# API Gateway Configuration for Assessment-Evaluation Service

## ✅ Configuration Complete!

The API Gateway has been successfully configured to route requests to the **assessment-evaluation-service**.

---

## 📋 Routes Added

### Route 4: Assessments Endpoint
```properties
spring.cloud.gateway.routes[3].id=assessment-service-assessments
spring.cloud.gateway.routes[3].uri=lb://assessment-evaluation-service
spring.cloud.gateway.routes[3].predicates[0]=Path=/api/v1/assessments/**
```
- **Handles**: All assessment CRUD operations
- **Protected**: Yes (JWT required via AuthenticationFilter)
- **Example**: `http://localhost:8082/api/v1/assessments/course/5`

### Route 5: Questions Endpoint
```properties
spring.cloud.gateway.routes[4].id=assessment-service-questions
spring.cloud.gateway.routes[4].uri=lb://assessment-evaluation-service
spring.cloud.gateway.routes[4].predicates[0]=Path=/api/v1/questions/**
```
- **Handles**: Question CRUD operations
- **Protected**: Yes (JWT required)
- **Example**: `http://localhost:8082/api/v1/questions/10`

### Route 6: Submissions Endpoint
```properties
spring.cloud.gateway.routes[5].id=assessment-service-submissions
spring.cloud.gateway.routes[5].uri=lb://assessment-evaluation-service
spring.cloud.gateway.routes[5].predicates[0]=Path=/api/v1/submissions/**
```
- **Handles**: 3-step submission workflow + grading
- **Protected**: Yes (JWT required)
- **Example**: `http://localhost:8082/api/v1/submissions/student/123`

### Route 7: Swagger UI (Optional - For Development)
```properties
spring.cloud.gateway.routes[6].id=assessment-service-swagger
spring.cloud.gateway.routes[6].uri=lb://assessment-evaluation-service
spring.cloud.gateway.routes[6].predicates[0]=Path=/swagger-ui/**,/v3/api-docs/**
```
- **Handles**: Swagger UI access through gateway
- **Protected**: No (public for development)
- **Example**: `http://localhost:8082/swagger-ui/index.html`

---

## 🔄 How Load Balancing Works

```
Frontend (Port 5173)
    ↓
API Gateway (Port 8082)
    ↓
Eureka Discovery (Port 8761)
    ↓
Assessment-Evaluation-Service (Port 8085)
```

### Request Flow Example:
```
1. Frontend: POST http://localhost:8082/api/v1/assessments
2. Gateway: Checks JWT token (AuthenticationFilter)
3. Gateway: Looks up "assessment-evaluation-service" in Eureka
4. Gateway: Routes to http://localhost:8085/api/v1/assessments
5. Service: Processes request and returns response
6. Gateway: Returns response to frontend
```

---

## 🚀 Starting the Services (Correct Order)

### 1. Start Eureka Server (Port 8761)
```bash
cd backend/eureka-server
mvn spring-boot:run
```
Wait for: `"Started Eureka Server"`

### 2. Start User Management Service (Port 8083)
```bash
cd backend/user-management-service
mvn spring-boot:run
```
Wait for: `"Registered with Eureka"`

### 3. Start Assessment-Evaluation Service (Port 8085)
```bash
cd backend/assessment-evaluation-service
mvn spring-boot:run
```
Wait for: `"Registered with Eureka"`

### 4. Start API Gateway (Port 8082)
```bash
cd backend/api-gateway
mvn spring-boot:run
```
Wait for: `"Started ApigatewayApplication"`

### 5. Start Frontend (Port 5173)
```bash
cd frontend
npm run dev
```

---

## 📝 Frontend Configuration Update

**Update**: `frontend/src/services/assessmentService.js`

Change the base URL from direct service call to API Gateway:

```javascript
// OLD (Direct to service)
const API_BASE_URL = "http://localhost:8085/api/v1";

// NEW (Through API Gateway)
const API_BASE_URL = "http://localhost:8082/api/v1";
```

---

## ✅ Verification Checklist

### 1. Check Eureka Dashboard
Visit: `http://localhost:8761`

Should see:
- ✅ `USER-MANAGEMENT-SERVICE` (1 instance)
- ✅ `ASSESSMENT-EVALUATION-SERVICE` (1 instance)
- ✅ `API-GATEWAY` (1 instance)

### 2. Test Gateway Routes

**Test Assessments (with JWT):**
```bash
# Login first
curl -X POST http://localhost:8082/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"instructor@example.com","password":"password123"}'

# Get token from response, then:
curl -X GET http://localhost:8082/api/v1/assessments/course/5 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "X-User-Id: 1" \
  -H "X-User-Role: INSTRUCTOR"
```

**Test Direct Service (bypassing gateway):**
```bash
curl -X GET http://localhost:8085/api/v1/assessments/course/5 \
  -H "X-User-Id: 1" \
  -H "X-User-Role: INSTRUCTOR"
```

Both should return the same data!

### 3. Check Swagger UI

**Through Gateway:**
`http://localhost:8082/swagger-ui/index.html`

**Direct to Service:**
`http://localhost:8085/swagger-ui/index.html`

---

## 🔐 Security Configuration

### JWT Authentication
- **Applied to**: All routes EXCEPT `/api/v1/auth/**`
- **Filter**: `AuthenticationFilter` (global filter)
- **Headers Required**:
  - `Authorization: Bearer <token>`
  - `X-User-Id: <userId>`
  - `X-User-Role: <role>`

### CORS Configuration
```properties
allowed-origins=http://localhost:5173,http://localhost:3000
allowed-methods=GET,POST,PUT,DELETE,OPTIONS
allowed-headers=*
allow-credentials=true
```

---

## 🐛 Troubleshooting

### Issue 1: Gateway Can't Find Service
**Error**: `503 Service Unavailable`

**Solution**:
1. Check Eureka dashboard - is service registered?
2. Check service name matches: `assessment-evaluation-service`
3. Wait 30 seconds for service discovery to propagate

### Issue 2: JWT Authentication Fails
**Error**: `401 Unauthorized`

**Solution**:
1. Ensure JWT secret matches between services
2. Check token hasn't expired
3. Verify headers are being sent correctly

### Issue 3: CORS Errors
**Error**: `Access-Control-Allow-Origin error`

**Solution**:
1. Check frontend origin is in allowed list
2. Verify `allow-credentials=true` is set
3. Ensure preflight OPTIONS requests are allowed

### Issue 4: Routes Not Working
**Error**: `404 Not Found`

**Solution**:
1. Check route path matches your API endpoints
2. Verify predicates are correct
3. Check gateway logs: `logging.level.org.springframework.cloud.gateway=DEBUG`

---

## 📊 All Available Routes (Complete List)

| Route ID | Path Pattern | Service | Port | Protected |
|----------|--------------|---------|------|-----------|
| user-management-auth | /api/v1/auth/** | user-management-service | 8083 | No |
| user-management-users | /api/v1/users/** | user-management-service | 8083 | Partial |
| user-management-roles | /api/v1/roles/** | user-management-service | 8083 | Yes |
| assessment-service-assessments | /api/v1/assessments/** | assessment-evaluation-service | 8085 | Yes |
| assessment-service-questions | /api/v1/questions/** | assessment-evaluation-service | 8085 | Yes |
| assessment-service-submissions | /api/v1/submissions/** | assessment-evaluation-service | 8085 | Yes |
| assessment-service-swagger | /swagger-ui/**, /v3/api-docs/** | assessment-evaluation-service | 8085 | No |

---

## 🎯 Next Steps

1. **Update Frontend Base URL**:
   - Change from `http://localhost:8085` to `http://localhost:8082`
   
2. **Test Complete Flow**:
   - Login → Get JWT → Create Assessment → Submit → Grade
   
3. **Add More Services** (Future):
   - Course Management Service
   - Notification Service
   - Video Streaming Service
   - Chat Service

4. **Production Configuration**:
   - Use environment variables for URLs
   - Enable HTTPS
   - Add rate limiting
   - Add circuit breakers

---

## 📚 Configuration Summary

**File Modified**: `backend/api-gateway/src/main/resources/application.properties`

**Routes Added**: 4 routes (Assessments, Questions, Submissions, Swagger)

**Load Balancer**: Uses Eureka service discovery with `lb://` prefix

**Status**: ✅ **READY TO TEST**

---

## 🔍 Monitoring & Debugging

### Gateway Actuator Endpoints
- Health: `http://localhost:8082/actuator/health`
- Gateway Routes: `http://localhost:8082/actuator/gateway/routes`
- Gateway Filters: `http://localhost:8082/actuator/gateway/globalfilters`

### Useful Logs
```bash
# Watch gateway logs
tail -f backend/api-gateway/logs/application.log

# Check service registration
curl http://localhost:8761/eureka/apps/ASSESSMENT-EVALUATION-SERVICE
```

---

**Configuration Completed**: November 5, 2025  
**Status**: ✅ Ready for integration testing
