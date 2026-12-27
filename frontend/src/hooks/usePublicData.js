import { useEffect, useState } from 'react'
import { fetchCollection, fetchCollectionPage, fetchItem } from '../api.js'

export function usePublicCollection(resource) {
  const [state, setState] = useState({ items: [], loading: true, error: '' })

  useEffect(() => {
    let active = true
    // Clear results from the previous resource before starting this request.
    // oxlint-disable-next-line react/set-state-in-effect
    setState({ items: [], loading: true, error: '' })

    fetchCollection(resource)
      .then((items) => {
        if (active) setState({ items, loading: false, error: '' })
      })
      .catch((error) => {
        if (active) {
          setState({
            items: [],
            loading: false,
            error: error.message || 'Tidak dapat memuat informasi.',
          })
        }
      })

    return () => {
      active = false
    }
  }, [resource])

  return state
}

export function usePublicCollectionPage(resource, page, search) {
  const [state, setState] = useState({
    items: [],
    count: 0,
    hasNext: false,
    hasPrevious: false,
    loading: true,
    error: '',
  })

  useEffect(() => {
    let active = true
    // Reset results when the page or search query changes.
    // oxlint-disable-next-line react/set-state-in-effect
    setState({
      items: [],
      count: 0,
      hasNext: false,
      hasPrevious: false,
      loading: true,
      error: '',
    })

    fetchCollectionPage(resource, { page, search })
      .then((result) => {
        if (active) setState({ ...result, loading: false, error: '' })
      })
      .catch((error) => {
        if (active) {
          setState({
            items: [],
            count: 0,
            hasNext: false,
            hasPrevious: false,
            loading: false,
            error: error.message || 'Tidak dapat memuat informasi.',
          })
        }
      })

    return () => {
      active = false
    }
  }, [resource, page, search])

  return state
}

export function useMajelis() {
  return usePublicCollection('majelis')
}

export function usePublicItem(resource, id) {
  const [state, setState] = useState({ item: null, loading: true, error: '', status: null })

  useEffect(() => {
    let active = true
    // Clear the previous item before loading the new resource/id pair.
    // oxlint-disable-next-line react/set-state-in-effect
    setState({ item: null, loading: true, error: '', status: null })

    fetchItem(resource, id)
      .then((item) => {
        if (active) setState({ item, loading: false, error: '', status: null })
      })
      .catch((error) => {
        if (active) {
          setState({
            item: null,
            loading: false,
            error: error.message || 'Tidak dapat memuat informasi.',
            status: error.status ?? null,
          })
        }
      })

    return () => {
      active = false
    }
  }, [resource, id])

  return state
}
