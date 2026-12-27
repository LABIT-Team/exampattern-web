import mocks from '../mocks/analytics.json'

export const courses = [{ id: 'C1', name: 'Data Structures (sample)' }]
export const usingMocks = !import.meta.env.VITE_API_URL

// token comes from the shared login (Role 1 / Role 5) once it exists
export async function getAnalytics(courseId, year, token) {
  if (usingMocks) return mocks[year || 'all']
  const query = year ? `?year=${year}` : ''
  const res = await fetch(`${import.meta.env.VITE_API_URL}/courses/${courseId}/analytics${query}`,
    { headers: token ? { Authorization: token } : {} })
  const body = await res.json()
  if (!body.ok) throw new Error(body.error || 'Request failed')
  return body.data
}
