package handlers

import (
	"errors"
	"net/http"
	"task-board-api/models"
	"task-board-api/store"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

func GetTasks(c *gin.Context) {
	tasks, err := store.GetTasks()
	if err != nil {
		respondToStoreError(c, err)
		return
	}

	c.JSON(http.StatusOK, map[string]any{"success": true, "message": "Data retrieved successfully", "data": tasks})
}

func AddTask(c *gin.Context) {
	var task models.Task
	if err := c.ShouldBindJSON(&task); err != nil {
		c.JSON(http.StatusBadRequest, map[string]any{"success": false, "message": "Invalid request body"})
		return
	}

	createdTask, err := store.AddTask(task)
	if err != nil {
		respondToStoreError(c, err)
		return
	}

	c.JSON(http.StatusCreated, map[string]any{"success": true, "message": "Task added successfully", "data": createdTask})
}

func UpdateTask(c *gin.Context) {
	id := c.Param("id")

	var task models.TaskUpdate
	if err := c.ShouldBindJSON(&task); err != nil {
		c.JSON(http.StatusBadRequest, map[string]any{"success": false, "message": "Invalid request body"})
		return
	}

	updatedTask, err := store.UpdateTask(id, task)
	if err != nil {
		respondToStoreError(c, err)
		return
	}

	c.JSON(http.StatusOK, map[string]any{"success": true, "message": "Task updated successfully", "data": updatedTask})
}

func ToggleTaskComplete(c *gin.Context) {
	task, err := store.ToggleTaskComplete(c.Param("id"))
	if err != nil {
		respondToStoreError(c, err)
		return
	}

	c.JSON(http.StatusOK, map[string]any{"success": true, "message": "Task completion toggled successfully", "data": task})
}

func DeleteTask(c *gin.Context) {
	id := c.Param("id")

	if err := store.DeleteTask(id); err != nil {
		respondToStoreError(c, err)
		return
	}

	c.JSON(http.StatusOK, map[string]any{"success": true, "message": "Task deleted successfully"})
}

func respondToStoreError(c *gin.Context, err error) {
	status := http.StatusInternalServerError
	message := "Internal server error"

	switch {
	case errors.Is(err, store.ErrInvalidTaskID):
		status = http.StatusBadRequest
		message = "Invalid task ID"
	case errors.Is(err, mongo.ErrNoDocuments):
		status = http.StatusNotFound
		message = "Task not found"
	}

	c.JSON(status, map[string]any{"success": false, "message": message})
}
