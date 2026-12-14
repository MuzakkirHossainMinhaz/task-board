package main

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestNewRouterRegistersTaskCompletionRoute(t *testing.T) {
	gin.SetMode(gin.TestMode)

	for _, route := range newRouter().Routes() {
		if route.Method == http.MethodPatch && route.Path == "/tasks/:id/complete" {
			return
		}
	}

	t.Fatal("PATCH /tasks/:id/complete route was not registered")
}

func TestNewRouterUsesConfiguredCORSOrigins(t *testing.T) {
	gin.SetMode(gin.TestMode)
	t.Setenv("CORS_ALLOWED_ORIGINS", "https://board.example.com, https://admin.example.com")

	request := httptest.NewRequest(http.MethodOptions, "/tasks", nil)
	request.Header.Set("Origin", "https://admin.example.com")
	request.Header.Set("Access-Control-Request-Method", http.MethodGet)
	recorder := httptest.NewRecorder()

	newRouter().ServeHTTP(recorder, request)

	if got := recorder.Header().Get("Access-Control-Allow-Origin"); got != "https://admin.example.com" {
		t.Fatalf("Access-Control-Allow-Origin = %q, want %q", got, "https://admin.example.com")
	}
}
