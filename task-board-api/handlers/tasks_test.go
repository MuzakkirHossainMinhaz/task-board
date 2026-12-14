package handlers

import (
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"task-board-api/store"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

func TestRespondToStoreError(t *testing.T) {
	gin.SetMode(gin.TestMode)

	tests := []struct {
		name       string
		err        error
		statusCode int
		message    string
	}{
		{name: "invalid ID", err: store.ErrInvalidTaskID, statusCode: http.StatusBadRequest, message: "Invalid task ID"},
		{name: "missing task", err: mongo.ErrNoDocuments, statusCode: http.StatusNotFound, message: "Task not found"},
		{name: "database failure", err: errors.New("database unavailable"), statusCode: http.StatusInternalServerError, message: "Internal server error"},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			recorder := httptest.NewRecorder()
			context, _ := gin.CreateTestContext(recorder)

			respondToStoreError(context, test.err)

			if recorder.Code != test.statusCode {
				t.Errorf("response status = %d, want %d", recorder.Code, test.statusCode)
			}
			if !strings.Contains(recorder.Body.String(), `"success":false`) {
				t.Errorf("response body = %s, want success=false", recorder.Body.String())
			}
			if !strings.Contains(recorder.Body.String(), `"message":"`+test.message+`"`) {
				t.Errorf("response body = %s, want message %q", recorder.Body.String(), test.message)
			}
		})
	}
}

func TestInvalidTaskIDsReturnBadRequest(t *testing.T) {
	gin.SetMode(gin.TestMode)

	tests := []struct {
		name    string
		handler gin.HandlerFunc
		method  string
		body    string
	}{
		{name: "update", handler: UpdateTask, method: http.MethodPut, body: `{"id":"ignored-body-id","title":"only title"}`},
		{name: "toggle completion", handler: ToggleTaskComplete, method: http.MethodPatch},
		{name: "delete", handler: DeleteTask, method: http.MethodDelete},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			recorder := httptest.NewRecorder()
			context, _ := gin.CreateTestContext(recorder)
			context.Params = gin.Params{{Key: "id", Value: "not-an-object-id"}}
			context.Request = httptest.NewRequest(test.method, "/tasks/not-an-object-id", strings.NewReader(test.body))

			test.handler(context)

			if recorder.Code != http.StatusBadRequest {
				t.Errorf("response status = %d, want %d", recorder.Code, http.StatusBadRequest)
			}
			if !strings.Contains(recorder.Body.String(), `"message":"Invalid task ID"`) {
				t.Errorf("response body = %s, want invalid task ID message", recorder.Body.String())
			}
		})
	}
}
