"use client"
import React, { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import SideNavBar from '../components/SideNavBar'
import Result from '../components/Result'
import LoadingState from '../components/LoadingState'

const OutputContent: React.FC = () => {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [isLoading, setIsLoading] = useState(true)
  const [results, setResults] = useState<Array<{
    language: string
    imageUrl: string
    confidence?: number
  }>>([])

  // Get params from previous page
  const selectedStyle = searchParams?.get('style') || 'Malay'
  const executionArn = searchParams?.get('executionArn') || null

  useEffect(() => {
    const fetchResults = async () => {
      if (!executionArn) {
        setIsLoading(false)
        return
      }

      try {
        console.log('Fetching results for executionArn:', executionArn)
        
        const response = await fetch(
          `https://zzm1jzw6f2.execute-api.us-east-1.amazonaws.com/results?executionArn=${encodeURIComponent(executionArn)}`
        )
        
        console.log('Response status:', response.status)
        
        if (!response.ok) {
          const errorText = await response.text()
          console.error('API Error Response:', errorText)
          throw new Error(`HTTP error! status: ${response.status} - ${errorText}`)
        }

        const data = await response.json()
        console.log('Results data:', data)
        
        if (data.status === "SUCCEEDED" && data.result_url) {
          setResults([{
            language: selectedStyle,
            imageUrl: data.result_url,
            confidence: 0.95
          }])
        } else if (data.status === "FAILED") {
          console.error('Step Functions execution failed:', data.error)
          // You might want to show an error message to the user here
        } else if (data.status === "RUNNING") {
          console.log('Step Functions execution is still running')
          // You might want to poll again after a delay
          setTimeout(() => {
            fetchResults()
          }, 5000) // Poll every 5 seconds
        }
      } catch (err) {
        console.error("Error fetching results:", err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchResults()
  }, [executionArn, selectedStyle])

  const handleNewContent = () => router.push('/')

  const handleCopy = (content: string, language: string) => {
    console.log(`Copied ${language} content to clipboard`)
  }

  const handleDownload = (content: string, language: string) => {
    console.log(`Downloaded ${language} content`)
  }

  return (
    <div className="flex h-screen bg-white">
      <SideNavBar onNewContent={handleNewContent} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Localization Results</h1>
              <p className="text-gray-600 mt-1">Review and download your localized content</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">
                Style: {selectedStyle}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto bg-gray-50">
          {isLoading ? (
            <LoadingState 
              message="Fetching your localized content..."
              showProgress={true}
              progress={65}
            />
          ) : (
            <div className="max-w-6xl mx-auto p-8">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <Result 
                  results={results}
                  isLoading={false}
                  onCopy={handleCopy}
                  onDownload={handleDownload}
                />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default OutputContent
