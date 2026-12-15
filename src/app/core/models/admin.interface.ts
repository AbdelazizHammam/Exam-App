export interface AdminUsersResponse {
  status: boolean;
  code: number;
  payload: {
    data: AdminUser[];
    metadata: PaginationMetadata;
  };
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  profilePhoto: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAuditLogsResponse {
  status: boolean;
  code: number;
  payload: {
    data: AdminAuditLog[];
    metadata: PaginationMetadata;
  };
}

export interface AdminAuditLog {
  id: string;
  createdAt: string;
  actorId: string;
  actorUsername: string;
  actorEmail: string;
  actorRole: string;
  category: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown>;
  ipAddress: string;
  userAgent: string;
  httpMethod: string;
  path: string;
}

export interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
