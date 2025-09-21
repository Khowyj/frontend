"use client"
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import SideNavBar from '../components/SideNavBar'
import DropZone from '../components/DropZone'
import StyleButton from '../components/StyleButton'
import ChatBox from '../components/ChatBox'
import LoadingState from '../components/LoadingState'

// ContentLocalized page - main interface for content localization (first wireframe)
const ContentLocalized: React.FC = () => {
  const router = useRouter()
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [selectedStyle, setSelectedStyle] = useState<string>('Malay')
  const [isProcessing, setIsProcessing] = useState(false)

  const handleNewContent = () => {
    setSelectedFiles([])
    setSelectedStyle('Malay')
    setIsProcessing(false)
  }

  const handleFileSelect = (files: File[]) => {
    setSelectedFiles(files)
  }

  const handleStyleChange = (styleId: string) => {
    setSelectedStyle(styleId)
  }

    const handleSendMessage = async (message: string) => {
      console.log('Processing message:', message)
      setIsProcessing(true)

      if (selectedFiles.length === 0) {
        alert("Please select a file first.")
        setIsProcessing(false)
        return
      }

      try {
        const file = selectedFiles[0] // only first file for now
        const reader = new FileReader()

        reader.onloadend = async () => {
          const base64File = (reader.result as string).split(",")[1]
          
          // Validate base64 data
          if (!base64File) {
            throw new Error("Failed to convert file to base64")
          }

          // Map display names to API style IDs
          const styleMapping: { [key: string]: string } = {
            'Malay': 'ms',
            'Chinese': 'zh', 
            'Tamil': 'ta',
            'English': 'en'
          }
          
          const apiStyleId = styleMapping[selectedStyle] || selectedStyle

          // Generate a unique execution name for this request
          const executionName = `localization-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

          // Log the request data for debugging
          const requestData = {
            file: base64File,
            fileName: file.name,
            style: apiStyleId,
            instructions: message,
            executionArn: executionName // Add executionArn to request body
          }
          
          console.log('Sending request data:', {
            ...requestData,
            file: `${base64File.substring(0, 50)}...` // Log only first 50 chars of base64
          })

          const response = await fetch("https://zzm1jzw6f2.execute-api.us-east-1.amazonaws.com/upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestData)
          })

          if (!response.ok) {
            // Get more detailed error information
            const errorText = await response.text()
            console.error('API Error Response:', errorText)
            throw new Error(`HTTP error! status: ${response.status} - ${errorText}`)
          }

          const data = await response.json()
          console.log("Upload success:", data)

          // Navigate to output page with executionArn
          router.push(`/output-content?style=${selectedStyle}&executionArn=${data.executionArn}`)
        }

        reader.readAsDataURL(file)

      } catch (err) {
        console.error("Error uploading:", err)
        alert("Upload failed: " + err)
        setIsProcessing(false)
      }
    }





  return (
    <div className="flex h-screen bg-white">
      {/* Left Sidebar */}
      <SideNavBar onNewContent={handleNewContent} />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Content Localization</h1>
              <p className="text-gray-600 mt-1">Upload your content and customize the localization settings</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">
                {selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''} selected
              </span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto">
          {isProcessing ? (
            <LoadingState 
              message="Localizing your content..."
              showProgress={true}
              progress={65}
            />
          ) : (
            <div className="max-w-4xl mx-auto p-8 space-y-8">
              {/* File Upload Section */}
              <section>
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Upload Content</h2>
                <DropZone 
                  onFileSelect={handleFileSelect}
                  maxFiles={10}
                />
              </section>

              {/* Style Selection Section */}
              <section>
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Customize Style</h2>
                <StyleButton 
                  selectedStyle={selectedStyle}
                  onStyleChange={handleStyleChange}
                />
              </section>

              {/* Instructions Section */}
              <section>
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Additional Instructions</h2>
                <ChatBox 
                  onSendMessage={handleSendMessage}
                  placeholder="Describe any specific requirements for your localization (target audience, tone, specific terminology, etc.)"
                  disabled={selectedFiles.length === 0}
                />
              </section>

              {/* Action Buttons */}
              <section className="pt-6 border-t border-gray-200">
                <div className="flex items-center justify-end space-x-4">
                  <button className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                    Save Draft
                  </button>
                  <button 
                    onClick={() => handleSendMessage("Process with current settings")}
                    disabled={selectedFiles.length === 0}
                    className={`
                      px-8 py-2 rounded-lg font-medium transition-colors
                      ${selectedFiles.length === 0
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                      }
                    `}
                  >
                    Start Localization
                  </button>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default ContentLocalized
