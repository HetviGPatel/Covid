import React, { useState, useRef } from 'react';
import axios from 'axios';
import { FaUpload, FaSpinner, FaInfoCircle } from 'react-icons/fa';
import '../styles/AiFriend.css';


const AiFriend = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.match('image.*')) {
        setError('Please select an image file (JPEG, PNG)');
        return;
      }

      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setPrediction(null);
      setError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select an image first');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:8000/api/predict-covid', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(token && { 'Authorization': `Bearer ${token}` })
        }
      });

      setPrediction(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze image. Please try again.');
      console.error('Prediction error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };


  return (
    <>

      {/* <Sidebar activeView={activeView} setActiveView={setActiveView} /> */}
      <div className="ai-friend-container">
        <div className="ai-friend-header">
          <h1>AI Health Friend</h1>
          <p className="ai-friend-subtitle">
            Upload a chest X-ray image to detect potential COVID-19 infection
          </p>
        </div>

        <div className="ai-friend-content">
          <div className="upload-section">
            <form onSubmit={handleSubmit} className="upload-form">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="file-input"
                id="xray-upload"
              />

              <div className="upload-area" onClick={triggerFileInput}>
                {preview ? (
                  <div className="image-preview">
                    <img src={preview} alt="X-ray preview" />
                  </div>
                ) : (
                  <div className="upload-prompt">
                    <FaUpload className="upload-icon" />
                    <p>Click to upload chest X-ray image</p>
                    <p className="file-types">Supports: JPEG, PNG</p>
                  </div>
                )}
              </div>

              <div className="action-buttons">
                {preview && !isLoading && (
                  <button
                    type="button"
                    className="clear-btn"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreview(null);
                      setPrediction(null);
                      fileInputRef.current.value = '';
                    }}
                  >
                    Clear
                  </button>
                )}

                <button
                  type="submit"
                  className="analyze-btn"
                  disabled={!selectedFile || isLoading}
                >
                  {isLoading ? (
                    <>
                      <FaSpinner className="spinner" />
                      Analyzing...
                    </>
                  ) : (
                    'Analyze Image'
                  )}
                </button>
              </div>
            </form>

            {error && (
              <div className="error-message">
                <FaInfoCircle className="error-icon" />
                {error}
              </div>
            )}
          </div>

          {prediction && (
            <div className="results-section">
              <h2>Analysis Results</h2>

              <div className={`result-card ${prediction.prediction.toLowerCase()}`}>
                <h3>Diagnosis: {prediction.prediction}</h3>
                <p>Confidence: {(prediction.confidence * 100).toFixed(2)}%</p>

                <div className="probability-meter">
                  <div className="meter-labels">
                    <span>Normal</span>
                    <span>COVID-19</span>
                  </div>
                  <div className="meter-bar">
                    <div
                      className="normal-progress"
                      style={{ width: `${prediction.class_probabilities.Normal * 100}%` }}
                    ></div>
                    <div
                      className="covid-progress"
                      style={{ width: `${prediction.class_probabilities['COVID-19'] * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="recommendations"> 
                <h3>Recommendations</h3>
                {prediction.prediction === 'COVID-19' ? (
                  <ul>
                    <li>Consult with a healthcare professional immediately</li>
                    <li>Isolate yourself to prevent potential spread</li>
                    <li>Monitor your symptoms closely</li>
                    <li>Get tested with a PCR test for confirmation</li>
                  </ul>
                ) : (
                  <ul>
                    <li>No signs of COVID-19 detected in the X-ray</li>
                    <li>Continue following preventive measures</li>
                    <li>Consult a doctor if you have symptoms</li>
                  </ul>
                )}
              </div>
            </div>
          )}

          <div className="disclaimer">
            <h3>Important Disclaimer</h3>
            <p>
              This AI tool is for informational purposes only and is not a substitute for professional
              medical advice, diagnosis, or treatment. Always seek the advice of your physician or
              other qualified health provider with any questions you may have regarding a medical
              condition. Never disregard professional medical advice or delay in seeking it because
              of something you have read or interpreted from this tool.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default AiFriend;