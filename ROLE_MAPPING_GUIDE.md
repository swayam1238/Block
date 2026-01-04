# 🔐 **Role Mapping Guide - Decentralized Question Paper System**

## **📋 Overview**
This document defines the consistent role mapping across all components of the system to prevent permission errors and ensure proper access control.

---

## **🎯 Smart Contract Role Definition**

### **QuestionPaperSystem.sol**
```solidity
enum UserRole { 
    CONTRIBUTOR,    // 0
    ADMIN,          // 1  
    COLLEGE_REP     // 2
}
```

### **Role Constants**
```solidity
bytes32 public constant CONTRIBUTOR_ROLE = keccak256("CONTRIBUTOR_ROLE");
bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
bytes32 public constant COLLEGE_REP_ROLE = keccak256("COLLEGE_REP_ROLE");
```

---

## **🖥️ Frontend Role Mapping**

### **UserRole Enum (TypeScript)**
```typescript
enum UserRole {
  CONTRIBUTOR = 'contributor',
  ADMIN = 'admin', 
  COLLEGE_REP = 'college_rep'
}
```

### **Blockchain to Frontend Mapping**
```typescript
// authService.ts & blockchainService.ts
const roleMap: { [key: number]: UserRole } = {
  0: UserRole.CONTRIBUTOR, // CONTRIBUTOR
  1: UserRole.ADMIN,       // ADMIN
  2: UserRole.COLLEGE_REP  // COLLEGE_REP
};
```

### **Frontend to Blockchain Mapping**
```typescript
// blockchainService.ts - registerUser()
switch (role.toLowerCase()) {
  case 'contributor': roleValue = 0; break;  // CONTRIBUTOR
  case 'admin': roleValue = 1; break;        // ADMIN
  case 'college_rep': roleValue = 2; break;  // COLLEGE_REP
}
```

---

## **🔧 Backend Role Mapping**

### **Role Validation**
```typescript
// auth.ts - register endpoint
if (![0, 1, 2].includes(role)) {
  throw createError('Invalid role. Must be 0 (Contributor), 1 (Admin), or 2 (College Rep)', 400);
}
```

### **Role-Based Access Control**
```typescript
// auth.ts - requireRole middleware
export const requireRole = (allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!allowedRoles.includes(req.user.role)) {
      throw createError('Insufficient permissions', 403);
    }
    next();
  };
};
```

### **Route Protection Examples**
```typescript
// Admin only routes
router.post('/', authenticateUser, requireRole(['admin']), ...)

// Contributor routes  
router.post('/', authenticateUser, requireRole(['contributor']), ...)

// College Rep routes
router.get('/', authenticateUser, requireRole(['college_rep']), ...)
```

---

## **🔄 Role Flow Diagram**

```
User Registration → Smart Contract → Frontend → Backend
     ↓                ↓              ↓         ↓
  Select Role → Store as 0,1,2 → Map to String → Validate 0,1,2
```

---

## **✅ Permission Matrix**

| Action | Contributor | Admin | College Rep |
|--------|-------------|-------|-------------|
| Submit Questions | ✅ | ✅ | ❌ |
| Review Questions | ❌ | ✅ | ❌ |
| Create Papers | ❌ | ✅ | ❌ |
| Download Papers | ❌ | ❌ | ✅ |
| Submit Error Reports | ❌ | ❌ | ✅ |
| View Discussions | ✅ | ✅ | ✅ |
| Post Discussions | ✅ | ✅ | ✅ |

---

## **🚨 Common Issues & Solutions**

### **Issue 1: "Insufficient permissions" Error**
**Cause**: Role mapping mismatch between frontend and backend
**Solution**: Ensure consistent role values (0,1,2) across all components

### **Issue 2: "User not registered" Error**  
**Cause**: User not properly registered in smart contract
**Solution**: Check `registerUser()` function call and role assignment

### **Issue 3: "AccessControl: sender does not have required role"**
**Cause**: Smart contract role not properly granted
**Solution**: Verify role granting in constructor and registration

---

## **🔧 Deployment Checklist**

### **Smart Contract Deployment**
- [ ] Deploy QuestionPaperSystem contract
- [ ] Grant DEFAULT_ADMIN_ROLE to deployer
- [ ] Grant ADMIN_ROLE to deployer
- [ ] Verify role constants are properly set

### **Frontend Configuration**
- [ ] Update role mapping in authService.ts
- [ ] Update role mapping in blockchainService.ts
- [ ] Verify UserRole enum values
- [ ] Test role-based navigation

### **Backend Configuration**
- [ ] Update role validation in auth.ts
- [ ] Configure role-based middleware
- [ ] Test API endpoints with different roles
- [ ] Verify blockchain service role mapping

---

## **📝 Testing Commands**

### **Test Role Registration**
```bash
# Register as Contributor (role: 0)
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","college":"Test College","role":0,"walletAddress":"0x..."}'

# Register as Admin (role: 1)  
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin User","email":"admin@example.com","college":"Admin College","role":1,"walletAddress":"0x..."}'

# Register as College Rep (role: 2)
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Rep User","email":"rep@example.com","college":"Rep College","role":2,"walletAddress":"0x..."}'
```

### **Test Role-Based Access**
```bash
# Test admin-only endpoint
curl -X GET http://localhost:3001/api/questions/pending \
  -H "Authorization: Bearer <admin-token>"

# Test contributor-only endpoint  
curl -X POST http://localhost:3001/api/questions \
  -H "Authorization: Bearer <contributor-token>"
```

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Status**: ✅ Implemented


