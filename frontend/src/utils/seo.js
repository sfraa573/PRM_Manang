import { useEffect } from 'react'

const defaultDescription = 'Informasi resmi PRM Manang.'

export function useDocumentMeta(title, description = defaultDescription) {
  useEffect(() => {
    document.title = `${title} | PRM Manang`

    let metaDescription = document.querySelector('meta[name="description"]')
    if (!metaDescription) {
      metaDescription = document.createElement('meta')
      metaDescription.name = 'description'
      document.head.append(metaDescription)
    }

    metaDescription.content = (description || defaultDescription).replace(/\s+/g, ' ').trim().slice(0, 160)
  }, [title, description])
}
