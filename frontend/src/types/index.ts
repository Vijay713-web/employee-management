export interface User {
  id: number;
  fullName: string;
  email: string;
  role: string; // ADMIN, HR, MANAGER, EMPLOYEE
  department?: string;
  profileImage?: string;
  phone?: string;
  enabled: boolean;
  lastLogin?: string;
}

export interface Employee {
  id: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  alternatePhone?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  maritalStatus?: string;
  profileImage?: string;
  aadharNumber?: string;
  panNumber?: string;
  
  // Address
  currentAddress?: string;
  permanentAddress?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;

  // Emergency Contact
  emergencyContactName?: string;
  emergencyContactRelation?: string;
  emergencyContactPhone?: string;

  // Employment
  department?: string;
  designation?: string;
  joiningDate?: string;
  confirmationDate?: string;
  probationPeriod?: number;
  employmentType?: string;
  reportingManagerId?: number;
  reportingManagerName?: string;

  // Salary Details
  basicSalary?: number;
  hra?: number;
  da?: number;
  medicalAllowance?: number;
  specialAllowance?: number;

  // Bank details
  pfNumber?: string;
  esiNumber?: string;
  uanNumber?: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  branch?: string;

  // Documents
  resumeUrl?: string;
  offerLetterUrl?: string;
  appointmentLetterUrl?: string;
  idProofUrl?: string;
  addressProofUrl?: string;

  // Skills & Education
  skills?: string;
  highestQualification?: string;
  university?: string;
  yearOfPassing?: number;
  previousExperience?: number;
  previousCompany?: string;

  status: string; // ACTIVE, INACTIVE, RESIGNED, TERMINATED
  resignationDate?: string;
  lastWorkingDay?: string;
  exitInterviewDate?: string;
  notes?: string;
}

export interface Attendance {
  id: number;
  employeeId: number;
  employeeName: string;
  date: string;
  checkInTime: string;
  checkOutTime?: string;
  status: string; // PRESENT, ABSENT, LATE, HALF_DAY
  workingHours?: number;
  overtimeHours?: number;
  shiftId?: number;
  shiftName?: string;
}

export interface Leave {
  id: number;
  employeeId: number;
  employeeName: string;
  leaveType: string; // SICK, CASUAL, ANNUAL, EMERGENCY
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: string; // PENDING, APPROVED, REJECTED
  approvedById?: number;
  approvedByName?: string;
  approvalRemarks?: string;
  appliedAt: string;
}

export interface Salary {
  id: number;
  employeeId: number;
  employeeName: string;
  designation: string;
  department: string;
  basicSalary: number;
  hra: number;
  da: number;
  medicalAllowance: number;
  specialAllowance: number;
  bonus?: number;
  pf?: number;
  professionalTax?: number;
  tds?: number;
  otherDeductions?: number;
  netPay: number;
  effectiveFrom: string;
  effectiveTo?: string;
  salaryStructure?: string;
  updatedById?: number;
  updatedByName?: string;
  remarks?: string;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  headId?: number;
  headName?: string;
  budget?: number;
  employeeCount: number;
}

export interface Shift {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  description?: string;
}

export interface Holiday {
  id: number;
  name: string;
  date: string;
  type: string; // NATIONAL, OPTIONAL
  description?: string;
}

export interface Asset {
  id: number;
  assetCode: string;
  assetType: string; // LAPTOP, MOUSE, MONITOR, ID_CARD, PHONE, CHAIR
  make: string;
  model: string;
  serialNumber?: string;
  assignedToId?: number;
  assignedToName?: string;
  assignedDate?: string;
  returnDate?: string;
  conditionStatus?: string;
  status: string; // AVAILABLE, ASSIGNED, DAMAGED, RETURNED
}

export interface Training {
  id: number;
  title: string;
  description?: string;
  trainer: string;
  startDate: string;
  endDate: string;
  enrolledEmployeeIds?: number[];
  enrolledCount: number;
  completionStatus: string;
}

export interface Performance {
  id: number;
  employeeId: number;
  employeeName: string;
  reviewCycle: string;
  selfRating?: number;
  managerRating?: number;
  strengths?: string;
  improvements?: string;
  finalScore: number;
  reviewedById?: number;
  reviewedByName?: string;
  reviewDate: string;
}

export interface Promotion {
  id: number;
  employeeId: number;
  employeeName: string;
  oldDesignation: string;
  newDesignation: string;
  oldSalary: number;
  newSalary: number;
  effectiveDate: string;
  reason?: string;
  approvedById?: number;
  approvedByName?: string;
}

export interface ActivityLog {
  id: number;
  userEmail: string;
  action: string;
  entityType?: string;
  entityId?: number;
  details?: string;
  oldValue?: string;
  newValue?: string;
  ipAddress?: string;
  timestamp: string;
  createdAt: string;
}

export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string; // LEAVE, SALARY, BIRTHDAY, ANNIVERSARY, SYSTEM
  isRead: boolean;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  fullName: string;
  email: string;
  password: string;
  role: string;
}

export interface JwtResponse {
  token: string;
  type: string;
  id: number;
  email: string;
  fullName: string;
  role: string;
}
