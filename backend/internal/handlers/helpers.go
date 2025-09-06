package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/gorilla/mux"
)

// Response represents a standardized API response
type Response struct {
	Success bool        `json:"success"`
	Data    interface{} `json:"data,omitempty"`
	Error   *ErrorInfo  `json:"error,omitempty"`
}

// ErrorInfo contains detailed error information
type ErrorInfo struct {
	Message string `json:"message"`
	Code    int    `json:"code"`
	Details string `json:"details,omitempty"`
}

// sendJSONResponse sends a JSON response with the given status code and data
func sendJSONResponse(w http.ResponseWriter, statusCode int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)

	// Handle successful responses
	response := Response{
		Success: statusCode >= 200 && statusCode < 300,
		Data:    data,
	}

	// Encode and send the response
	if err := json.NewEncoder(w).Encode(response); err != nil {
		// If encoding fails, log the error and send a simple error response
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
	}
}

// sendErrorResponse sends a JSON error response with the given status code and error details
func sendErrorResponse(w http.ResponseWriter, statusCode int, err error, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)

	errorDetails := ""
	if err != nil {
		errorDetails = err.Error()
	}

	response := Response{
		Success: false,
		Error: &ErrorInfo{
			Message: message,
			Code:    statusCode,
			Details: errorDetails,
		},
	}

	// Encode and send the error response
	if encodeErr := json.NewEncoder(w).Encode(response); encodeErr != nil {
		// If encoding fails, log the error and send a simple error response
		http.Error(w, "Failed to encode error response", http.StatusInternalServerError)
	}
}

// getRequestParam gets a URL parameter from the request using Gorilla mux vars
func getRequestParam(r *http.Request, key string) string {
	vars := mux.Vars(r)
	return vars[key]
}

// getQueryParam gets a query parameter from the request
func getQueryParam(r *http.Request, key string) string {
	return r.URL.Query().Get(key)
}

// parseJSON parses the request body into the given struct
func parseJSON(r *http.Request, v interface{}) error {
	return json.NewDecoder(r.Body).Decode(v)
}

// respondWithJSON is a helper function to send a JSON response
func respondWithJSON(w http.ResponseWriter, statusCode int, data interface{}) {
	sendJSONResponse(w, statusCode, data)
}

// respondWithError is a helper function to send an error response
func respondWithError(w http.ResponseWriter, statusCode int, err error, message string) {
	sendErrorResponse(w, statusCode, err, message)
}
