# 🔧 **Role Mapping Fixes Summary**

## **🚨 Issues Identified & Fixed**

### **1. Inconsistent Role Mappings Across Components**

#### **❌ Problem:**
- **Smart Contract**: `enum UserRole { CONTRIBUTOR, ADMIN, COLLEGE_REP }` (0, 1, 2)
- **Frontend**: Incorrect mapping with roles 1, 2, 3 instead of 0, 1, 2
- **Backend**: Correct validation but inconsistent with frontend

#### **✅ Solution:**
- **Standardized all role mappings to use 0, 1, 2**
- **Updated frontend services to use correct role values**
- **Created comprehensive role mapping guide**

---

## **🔧 Files Modified**

### **Frontend Fixes**
1. **`frontend/src/services/authService.ts`**
   - Fixed role mapping from `{0: CONTRIBUTOR, 1: CONTRIBUTOR, 2: ADMIN, 3: COLLEGE_REP}` 
   - To: `{0: CONTRIBUTOR, 1: ADMIN, 2: COLLEGE_REP}`

2. **`frontend/src/services/blockchainService.ts`**
   - Fixed role value assignment in `registerUser()`
   - Changed from `contributor: 1, admin: 2, college_rep: 3`
   - To: `contributor: 0, admin: 1, college_rep: 2`

### **Backend Fixes**
3. **`backend/src/services/blockchainService.ts`**
   - Fixed role number conversion in `getUserFromBlockchain()`
   - Added proper `.toNumber()` conversion for role values

### **Smart Contract Fixes**
4. **`smart-contracts/contracts/QuestionPaperSystem.sol`**
   - Fixed `createQuestionPaper()` function parameters
   - Added missing encryption fields to struct constructor
   - Updated function signature to include encryption parameters

5. **`smart-contracts/scripts/deploy-complete.ts`**
   - Fixed admin user creation to use correct role value (1 instead of 2)
   - Updated to use `questionPaperSystem.registerUser()` instead of `userManagement.registerUser()`

---

## **📋 New Files Created**

### **Documentation**
1. **`ROLE_MAPPING_GUIDE.md`**
   - Comprehensive guide for consistent role mapping
   - Permission matrix and testing commands
   - Deployment checklist

2. **`ROLE_MAPPING_FIXES_SUMMARY.md`** (this file)
   - Summary of all fixes applied

### **Testing**
3. **`smart-contracts/scripts/test-role-mapping.ts`**
   - Test script to verify role mappings work correctly
   - Tests user registration, role-based access, and encryption

---

## **🎯 Role Mapping Standards**

### **Smart Contract (QuestionPaperSystem.sol)**
```solidity
enum UserRole { 
    CONTRIBUTOR,    // 0
    ADMIN,          // 1  
    COLLEGE_REP     // 2
}
```

### **Frontend (TypeScript)**
```typescript
const roleMap: { [key: number]: UserRole } = {
  0: UserRole.CONTRIBUTOR, // CONTRIBUTOR
  1: UserRole.ADMIN,       // ADMIN
  2: UserRole.COLLEGE_REP  // COLLEGE_REP
};

// Registration mapping
switch (role.toLowerCase()) {
  case 'contributor': roleValue = 0; break;  // CONTRIBUTOR
  case 'admin': roleValue = 1; break;        // ADMIN
  case 'college_rep': roleValue = 2; break;  // COLLEGE_REP
}
```

### **Backend (Node.js)**
```typescript
// Role validation
if (![0, 1, 2].includes(role)) {
  throw createError('Invalid role. Must be 0 (Contributor), 1 (Admin), or 2 (College Rep)', 400);
}
```

---

## **🚀 Deployment Instructions**

### **1. Deploy Smart Contracts**
```bash
cd smart-contracts
npx hardhat run scripts/deploy-complete.ts --network localhost
```

### **2. Test Role Mappings**
```bash
npx hardhat run scripts/test-role-mapping.ts --network localhost
```

### **3. Update Environment Variables**
Copy the contract addresses from deployment output to:
- `frontend/.env`
- `backend/.env`

### **4. Restart Services**
```bash
# Backend
cd backend && npm start

# Frontend  
cd frontend && npm start
```

---

## **✅ Verification Checklist**

### **Smart Contract**
- [ ] QuestionPaperSystem deployed successfully
- [ ] Role constants properly defined
- [ ] User registration works with roles 0, 1, 2
- [ ] Question submission with encryption works

### **Frontend**
- [ ] Role mapping uses 0, 1, 2 values
- [ ] User registration sends correct role values
- [ ] Role-based navigation works
- [ ] Authentication flow works

### **Backend**
- [ ] Role validation accepts 0, 1, 2
- [ ] API endpoints protected with correct roles
- [ ] Blockchain service uses correct role mapping
- [ ] User authentication works

---

## **🔍 Testing Commands**

### **Test User Registration**
```bash
# Register Contributor (role: 0)
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","college":"Test College","role":0,"walletAddress":"0x..."}'
```

### **Test Role-Based Access**
```bash
# Test admin endpoint
curl -X GET http://localhost:3001/api/questions/pending \
  -H "Authorization: Bearer <admin-token>"
```

---

## **🎉 Expected Results**

After applying these fixes:

1. **✅ No more "Insufficient permissions" errors**
2. **✅ Consistent role mapping across all components**
3. **✅ Proper user registration and authentication**
4. **✅ Role-based access control working correctly**
5. **✅ Encryption parameters properly handled**

---

**Status**: ✅ **COMPLETED**  
**Last Updated**: December 2024  
**Version**: 1.0


