const swaggerJsdoc = require("swagger-jsdoc");
const env = require("./env");

const baseUrl = `http://localhost:${env.port}/api`;

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "GreenMind API",
      version: "1.0.0",
      description: "REST API for the GreenMind plant e-commerce backend."
    },
    servers: [{ url: baseUrl, description: "API (includes /api prefix)" }],
    tags: [
      { name: "Health", description: "Service health" },
      { name: "Auth", description: "Registration, login, session" }
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "token",
          description: "HTTP-only JWT cookie set on login/register"
        }
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "string" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
            role: { type: "string", enum: ["user", "admin"] }
          }
        },
        ErrorMessage: {
          type: "object",
          properties: {
            message: { type: "string" }
          }
        }
      }
    },
    paths: {
      "/health": {
        get: {
          tags: ["Health"],
          summary: "Health check",
          responses: {
            200: {
              description: "Service is up",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      status: { type: "string", example: "ok" },
                      service: { type: "string", example: "greenshop-server" }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a new user",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name", "email", "password"],
                  properties: {
                    name: { type: "string", example: "Jane Plant" },
                    email: { type: "string", format: "email" },
                    password: { type: "string", format: "password", minLength: 8 }
                  }
                }
              }
            }
          },
          responses: {
            201: {
              description: "User created; `token` cookie set",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      user: { $ref: "#/components/schemas/User" }
                    }
                  }
                }
              }
            },
            400: { description: "Validation error" },
            409: { description: "Email already registered" }
          }
        }
      },
      "/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Sign in",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "password"],
                  properties: {
                    email: { type: "string", format: "email" },
                    password: { type: "string", format: "password" }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: "OK; `token` cookie set",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      user: { $ref: "#/components/schemas/User" }
                    }
                  }
                }
              }
            },
            401: { description: "Invalid credentials" }
          }
        }
      },
      "/auth/logout": {
        post: {
          tags: ["Auth"],
          summary: "Clear session cookie",
          responses: {
            200: {
              description: "Logged out",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string", example: "Logged out" }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Current user (requires cookie)",
          security: [{ cookieAuth: [] }],
          responses: {
            200: {
              description: "Current user",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      user: { $ref: "#/components/schemas/User" }
                    }
                  }
                }
              }
            },
            401: { description: "Not authenticated" }
          }
        }
      },
      "/auth/forgot-password": {
        post: {
          tags: ["Auth"],
          summary: "Request password reset email",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email"],
                  properties: {
                    email: { type: "string", format: "email" }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: "Generic success message (email privacy)",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string" }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/auth/reset-password": {
        post: {
          tags: ["Auth"],
          summary: "Reset password with token",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["token", "password"],
                  properties: {
                    token: { type: "string" },
                    password: { type: "string", format: "password" },
                    confirmPassword: { type: "string" }
                  }
                }
              }
            }
          },
          responses: {
            200: { description: "Password updated" },
            400: { description: "Invalid or expired token" }
          }
        }
      }
    }
  },
  apis: []
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = { swaggerSpec };
