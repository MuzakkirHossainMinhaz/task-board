package main

import (
	"errors"
	"log"
	"net/http"
	"os"
	"strings"
	"task-board-api/handlers"
	"task-board-api/store"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	if err := godotenv.Load(); err != nil && !errors.Is(err, os.ErrNotExist) {
		log.Fatalf("load .env file: %v", err)
	}

	if err := store.Connect(); err != nil {
		log.Fatalf("connect to MongoDB: %v", err)
	}

	router := newRouter()
	port := strings.TrimSpace(os.Getenv("PORT"))
	if port == "" {
		port = "8080"
	}
	if err := router.Run(":" + port); err != nil {
		log.Fatalf("run server: %v", err)
	}
}

func newRouter() *gin.Engine {
	router := gin.Default()
	router.Use(cors.New(corsConfig(os.Getenv("CORS_ALLOWED_ORIGINS"))))

	router.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, map[string]string{"success": "true", "message": "Welcome to the Task Board API!"})
	})

	router.GET("/tasks", handlers.GetTasks)
	router.POST("/tasks", handlers.AddTask)
	router.PUT("/tasks/:id", handlers.UpdateTask)
	router.PATCH("/tasks/:id/complete", handlers.ToggleTaskComplete)
	router.DELETE("/tasks/:id", handlers.DeleteTask)

	return router
}

func corsConfig(originsValue string) cors.Config {
	origins := make([]string, 0)
	for _, origin := range strings.Split(originsValue, ",") {
		if origin = strings.TrimSpace(origin); origin != "" {
			origins = append(origins, origin)
		}
	}
	if len(origins) == 0 {
		origins = []string{"http://localhost:5173"}
	}

	return cors.Config{
		AllowOrigins: origins,
		AllowMethods: []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders: []string{"Origin", "Content-Type", "Accept"},
	}
}
