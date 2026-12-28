
import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import { apiRequest } from '../../shared/api-client/api'
import '../styles/instructor.css'

function getResponseData(response) {
  if (response?.ok === false) {
    throw new Error(response.error || 'The backend request failed.')
  }

  return response?.data
}

export default function UploadPaper({
  onNavigate,
  selectedCourse,
  selectedPaper,
  onUploadComplete,
}) {
  const [selectedFile, setSelectedFile] = useState(null)
  const [createdPaper, setCreatedPaper] = useState(selectedPaper || null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [uploadMessage, setUploadMessage] = useState(
    selectedPaper?.upload_status === 'uploaded'
      ? 'PDF uploaded successfully. Awaiting processing.'
      : ''
  )

  const activePaper = createdPaper || selectedPaper

  function handleFileChange(event) {
    const file = event.target.files?.[0]

    if (!file) return

    if (activePaper) {
      setError(
        'A paper has already been created for this upload. Retry the existing upload instead of selecting another file.'
      )
      event.target.value = ''
      return
    }

    setError('')
    setUploadMessage('')

    if (
      file.type !== 'application/pdf' &&
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      setError('Please select a PDF file.')
      event.target.value = ''
      return
    }

    if (file.size === 0) {
      setError('The selected file is empty.')
      event.target.value = ''
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must not exceed 10 MB.')
      event.target.value = ''
      return
    }

    setSelectedFile(file)
  }

  async function handleUpload() {
    if (!selectedCourse || !selectedFile || uploading) return

    const courseId = selectedCourse.course_id || selectedCourse.id

    if (!courseId) {
      setError('The selected course is missing its course ID.')
      return
    }

    if (activePaper && activePaper.course_id !== courseId) {
      setError(
        'This paper belongs to another course. Please finish its upload before starting another paper.'
      )
      return
    }

    setUploading(true)
    setError('')
    setUploadMessage('Preparing exam paper...')

    try {
      let paper = activePaper

      // Create the paper only once.
      if (!paper) {
        const paperId = crypto.randomUUID()

        const createResponse = await apiRequest('/papers', {
          method: 'POST',
          body: JSON.stringify({
            id: paperId,
            course_id: courseId,
            filename: selectedFile.name,
          }),
        })

        const created = getResponseData(createResponse)

        if (!created?.id) {
          throw new Error(
            'Paper creation response did not contain a paper ID.'
          )
        }

        paper = {
          ...created,
          id: created.id,
          paper_id: created.paper_id || created.id,
          course_id: created.course_id || courseId,
          filename: created.filename || selectedFile.name,
        }

        setCreatedPaper(paper)
      }

      setUploadMessage('Requesting secure upload URL...')

      const urlResponse = await apiRequest(
        `/papers/${encodeURIComponent(paper.id || paper.paper_id)}/upload-url`,
        {
          method: 'POST',
          body: JSON.stringify({
            filename: selectedFile.name,
            content_type: 'application/pdf',
          }),
        }
      )

      const uploadData = getResponseData(urlResponse)

      if (!uploadData?.upload_url) {
        throw new Error('The backend did not return an upload URL.')
      }

      setUploadMessage('Uploading PDF to secure storage...')

      const uploadResponse = await fetch(uploadData.upload_url, {
        method: 'PUT',
        headers: uploadData.required_headers || {
          'Content-Type': 'application/pdf',
        },
        body: selectedFile,
      })

      if (!uploadResponse.ok) {
        throw new Error(
          'PDF upload failed with status ' + uploadResponse.status + '.'
        )
      }

      const completedPaper = {
        ...paper,
        id: paper.id || paper.paper_id,
        paper_id: paper.paper_id || paper.id,
        course_id: paper.course_id || courseId,
        filename: selectedFile.name,
        upload_status: 'uploaded',
      }

      setCreatedPaper(completedPaper)

      onUploadComplete?.(completedPaper)

      setUploadMessage(
        'PDF uploaded successfully. Awaiting processing.'
      )
    } catch (err) {
      setError(err.message || 'Unable to upload the examination paper.')
      setUploadMessage('')
    } finally {
      setUploading(false)
    }
  }

  const uploadComplete =
    uploadMessage ===
      'PDF uploaded successfully. Awaiting processing.' ||
    selectedPaper?.upload_status === 'uploaded'

  return (
    <div className="dashboard-layout">
      <Sidebar activePage="upload" onNavigate={onNavigate} />

      <main className="dashboard">
        <header className="upload-page-header">
          <div>
            <p className="page-breadcrumb">
              Pages / Exam Papers / Upload
            </p>

            <h1>Upload Exam Paper</h1>

            <p>
              Upload an authorized examination paper for processing
              and academic review.
            </p>
          </div>
        </header>

        <section className="upload-container">
          <div className="upload-information">
            <h2>Paper Information</h2>
            <p>Choose an examination PDF to get started.</p>
          </div>

          {selectedCourse ? (
            <div className="selected-course">
              <h3>Selected Course</h3>

              <p>
                <strong>
                  {selectedCourse.name ||
                    selectedCourse.course_name ||
                    selectedCourse.title}
                </strong>
              </p>

              <small>
                {selectedCourse.code || selectedCourse.course_code}
                {' · '}
                {selectedCourse.department || ''}
                {' · '}
                {selectedCourse.year || ''}
              </small>

              <button
                type="button"
                className="secondary-button"
                disabled={
                  uploading ||
                  uploadComplete ||
                  Boolean(activePaper)
                }
                onClick={() => onNavigate('courses')}
              >
                Change Course
              </button>
            </div>
          ) : (
            <div className="selected-course">
              <h3>No course selected</h3>

              <p>
                Select a course before uploading its examination paper.
              </p>

              <button
                type="button"
                className="secondary-button"
                onClick={() => onNavigate('courses')}
              >
                Choose Course
              </button>
            </div>
          )}

          <div className="upload-dropzone">
            <div className="upload-icon">PDF</div>

            <h3>Select an examination PDF</h3>

            <p>Choose a PDF file from your computer.</p>

            <label className="choose-file-button">
              Browse Files

              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                disabled={
                  uploading ||
                  uploadComplete ||
                  Boolean(activePaper)
                }
                hidden
              />
            </label>

            <small>PDF files only · Maximum size: 10 MB</small>
          </div>

          {error && (
            <div className="upload-error" role="alert">
              {error}
            </div>
          )}

          {(selectedFile || activePaper) && (
            <div className="selected-file">
              <div>
                <strong>
                  {selectedFile?.name ||
                    activePaper?.filename ||
                    'Previously uploaded paper'}
                </strong>

                {selectedFile && (
                  <p>
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                )}
              </div>

              <span className="file-ready">
                {uploadComplete ? 'Uploaded' : 'Ready'}
              </span>
            </div>
          )}

          {uploadMessage && (
            <div className="upload-notice" role="status">
              <strong>{uploadMessage}</strong>

              {uploadComplete && activePaper && (
                <>
                  <p>
                    Paper ID: {activePaper.id || activePaper.paper_id}
                  </p>

                  <p>Course ID: {activePaper.course_id}</p>

                  <p>
                    The PDF has been uploaded successfully. Its extraction
                    and processing status must be confirmed by the backend
                    before questions can be reviewed.
                  </p>
                </>
              )}
            </div>
          )}

          <div className="upload-notice">
            <strong>Important</strong>

            <p>
              Only upload examination papers you are authorized
              to use. Uploaded papers must pass processing and
              instructor review before contributing to student analytics.
            </p>
          </div>

          <button
            type="button"
            className="submit-upload-button"
            disabled={
              !selectedFile ||
              !selectedCourse ||
              uploading ||
              uploadComplete
            }
            onClick={handleUpload}
          >
            {uploading
              ? 'Uploading...'
              : uploadComplete
                ? 'Upload Complete'
                : activePaper
                  ? 'Retry Upload'
                  : 'Continue to Upload'}
          </button>
        </section>
      </main>
    </div>
  )
}
