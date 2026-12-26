export const ACCEPTED_FILES = '.pdf,.pptx,.png,.jpg,.jpeg,.webp,.bmp,.txt,.md'
const MAX_FILE_MB = 30
const MAX_IMAGE_SIDE = 2500
// Pages with less text than this are treated as pictures and read with OCR
const MIN_PAGE_TEXT = 20

const HELP_FOR_UNSUPPORTED = {
  ppt: 'Old .ppt files are not supported. Open it in PowerPoint and save it as .pptx or PDF.',
  doc: 'Word files are not supported yet. Save it as a PDF and upload that.',
  docx: 'Word files are not supported yet. Save it as a PDF and upload that.',
  heic: 'HEIC photos are not supported. Convert the photo to JPG, or take a screenshot of it.',
}

const createImageReader = () => {
  let workerPromise
  return {
    async read(image) {
      workerPromise ??= import('tesseract.js').then(({ createWorker }) => createWorker('eng'))
      const worker = await workerPromise.catch((error) => {
        throw new Error('Could not load the image reader. Check your internet connection and try again.', { cause: error })
      })
      return (await worker.recognize(image)).data.text
    },
    async close() {
      await workerPromise?.then((worker) => worker.terminate()).catch(() => {})
    },
  }
}

const imageToCanvas = async (blob) => {
  const bitmap = await createImageBitmap(blob)
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas
}

const readPdf = async (file, images, onProgress) => {
  const [pdfjs, { default: workerUrl }] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ])
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
  const assets = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}`
  const task = pdfjs.getDocument({
    data: await file.arrayBuffer(),
    cMapUrl: `${assets}/cmaps/`,
    standardFontDataUrl: `${assets}/standard_fonts/`,
    wasmUrl: `${assets}/wasm/`,
  })

  try {
    const pdf = await task.promise
    const pages = []
    for (let number = 1; number <= pdf.numPages; number++) {
      onProgress(`Reading page ${number} of ${pdf.numPages}`)
      const page = await pdf.getPage(number)
      const { items } = await page.getTextContent()
      let text = items.map((item) => (item.str ?? '') + (item.hasEOL ? '\n' : '')).join('')

      if (text.trim().length < MIN_PAGE_TEXT) {
        onProgress(`Reading scanned page ${number} of ${pdf.numPages}`)
        const base = page.getViewport({ scale: 1 })
        const viewport = page.getViewport({ scale: Math.min(3, MAX_IMAGE_SIDE / Math.max(base.width, base.height)) })
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(viewport.width)
        canvas.height = Math.round(viewport.height)
        await page.render({ canvas, viewport }).promise
        text = await images.read(canvas)
      }
      pages.push({ location: `page ${number}`, text })
      page.cleanup()
    }
    return pages
  } catch (error) {
    if (error.name === 'PasswordException') throw new Error('This PDF is password protected. Remove the password and try again.', { cause: error })
    if (error.name === 'InvalidPDFException') throw new Error('This PDF is damaged and could not be opened.', { cause: error })
    throw error
  } finally {
    await task.destroy()
  }
}

const readSlides = async (file, images, onProgress) => {
  onProgress('Reading slides')
  const { readPptx } = await import('./pptx.js')
  let slides
  try {
    slides = readPptx(new Uint8Array(await file.arrayBuffer()))
  } catch (error) {
    throw new Error('This presentation could not be opened. It may be damaged or password protected.', { cause: error })
  }

  const pages = []
  for (const slide of slides) {
    let { text } = slide
    if (text.length < MIN_PAGE_TEXT) {
      for (const image of slide.images) {
        onProgress(`Reading the picture on ${slide.location}`)
        text += `\n${await images.read(await imageToCanvas(new Blob([image])))}`
      }
    }
    pages.push({ location: slide.location, text })
  }
  return pages
}

export const extractPages = async (file, onProgress = () => {}) => {
  const extension = file.name.split('.').pop().toLowerCase()
  if (HELP_FOR_UNSUPPORTED[extension]) throw new Error(HELP_FOR_UNSUPPORTED[extension])
  if (!ACCEPTED_FILES.split(',').includes(`.${extension}`)) throw new Error(`.${extension} files are not supported.`)
  if (file.size > MAX_FILE_MB * 1024 * 1024) throw new Error(`This file is larger than ${MAX_FILE_MB} MB.`)

  const images = createImageReader()
  try {
    let pages
    if (extension === 'pdf') pages = await readPdf(file, images, onProgress)
    else if (extension === 'pptx') pages = await readSlides(file, images, onProgress)
    else if (extension === 'txt' || extension === 'md') pages = [{ location: '', text: await file.text() }]
    else {
      onProgress('Reading text in the image')
      const canvas = await imageToCanvas(file).catch((error) => {
        throw new Error('This image could not be opened.', { cause: error })
      })
      pages = [{ location: 'image', text: await images.read(canvas) }]
    }

    pages = pages.filter((page) => page.text.trim())
    if (!pages.length) throw new Error('No readable text was found in this file.')
    return pages
  } finally {
    await images.close()
  }
}
