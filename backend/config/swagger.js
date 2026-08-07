/**
 * OpenAPI 3.0 Specification for HQMS (Sanjeevani AI Systems) API
 */
const swaggerSpec = {
    openapi: '3.0.0',
    info: {
        title: 'HQMS - Sanjeevani AI Systems API',
        version: '2.0.0',
        description: 'Enterprise Medical Operating System API with AI Triage, EHR, Real-time Queue, Billing, and Appointment Scheduling.',
        contact: {
            name: 'HQMS Engineering Team',
            url: 'https://github.com/theja38/AI-Powered-Hospital-Management-System'
        }
    },
    servers: [
        {
            url: 'http://localhost:5000',
            description: 'Development Server'
        }
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Enter your JWT access token'
            }
        },
        schemas: {
            Patient: {
                type: 'object',
                properties: {
                    _id: { type: 'string', example: '65cb12345678901234567890' },
                    name: { type: 'string', example: 'John Doe' },
                    age: { type: 'number', example: 45 },
                    gender: { type: 'string', example: 'Male' },
                    contact: { type: 'string', example: '+91 9876543210' },
                    symptoms: { type: 'array', items: { type: 'string' }, example: ['chest pain', 'shortness of breath'] },
                    vitals: {
                        type: 'object',
                        properties: {
                            bloodPressure: { type: 'string', example: '140/90' },
                            heartRate: { type: 'number', example: 98 },
                            temperature: { type: 'number', example: 99.2 },
                            spO2: { type: 'number', example: 95 },
                            respRate: { type: 'number', example: 20 }
                        }
                    },
                    severityScore: { type: 'number', example: 85 },
                    triageCategory: { type: 'string', example: 'Emergency' },
                    status: { type: 'string', example: 'Waiting' }
                }
            },
            Bill: {
                type: 'object',
                properties: {
                    billNumber: { type: 'string', example: 'BILL-20260726-0001' },
                    patientId: { type: 'string', example: '65cb12345678901234567890' },
                    patientName: { type: 'string', example: 'John Doe' },
                    items: {
                        type: 'array',
                        items: {
                            type: 'object',
                            properties: {
                                description: { type: 'string', example: 'Paracetamol 500mg' },
                                quantity: { type: 'number', example: 2 },
                                unitPrice: { type: 'number', example: 50 },
                                amount: { type: 'number', example: 100 }
                            }
                        }
                    },
                    totalAmount: { type: 'number', example: 100 },
                    status: { type: 'string', example: 'Draft' }
                }
            }
        }
    },
    paths: {
        '/api/auth/login': {
            post: {
                summary: 'Authenticate User & Get Access Token',
                tags: ['Authentication'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['username', 'password'],
                                properties: {
                                    username: { type: 'string', example: 'doctor' },
                                    password: { type: 'string', example: 'password123' }
                                }
                            }
                        }
                    }
                },
                responses: {
                    200: { description: 'Authentication successful with JWT token' },
                    401: { description: 'Invalid credentials' }
                }
            }
        },
        '/api/patients': {
            get: {
                summary: 'Get all patients with filters',
                tags: ['Patients'],
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: 'List of patients retrieved successfully' }
                }
            },
            post: {
                summary: 'Register a new patient and trigger AI Triage',
                tags: ['Patients'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/Patient' }
                        }
                    }
                },
                responses: {
                    201: { description: 'Patient registered and queued successfully' }
                }
            }
        },
        '/api/queue': {
            get: {
                summary: 'Get active real-time hospital patient queue',
                tags: ['Queue'],
                responses: {
                    200: { description: 'Queue data retrieved' }
                }
            }
        },
        '/api/doctors': {
            get: {
                summary: 'Get all doctors and weekly shift schedules',
                tags: ['Doctors'],
                responses: {
                    200: { description: 'Doctors list' }
                }
            }
        },
        '/api/facilities': {
            get: {
                summary: 'Get hospital facilities and diagnostic tests with prices',
                tags: ['Facilities'],
                responses: {
                    200: { description: 'Facilities list' }
                }
            }
        }
    }
};

const swaggerHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>HQMS API Documentation</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
    <style>
        html { box-sizing: border-box; overflow: -moz-scrollbars-vertical; overflow-y: scroll; }
        *, *:before, *:after { box-sizing: inherit; }
        body { margin: 0; background: #fafafa; }
    </style>
</head>
<body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js" charset="UTF-8"></script>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-standalone-preset.js" charset="UTF-8"></script>
    <script>
    window.onload = function() {
        const ui = SwaggerUIBundle({
            spec: ${JSON.stringify(swaggerSpec)},
            dom_id: '#swagger-ui',
            deepLinking: true,
            presets: [
                SwaggerUIBundle.presets.apis,
                SwaggerUIStandalonePreset
            ],
            plugins: [
                SwaggerUIBundle.plugins.DownloadUrl
            ],
            layout: "StandaloneLayout"
        });
        window.ui = ui;
    };
    </script>
</body>
</html>
`;

module.exports = { swaggerSpec, swaggerHtml };
