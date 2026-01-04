// Notification Service for user notifications

export interface Notification {
  id: string;
  type: 'question_approved' | 'question_rejected' | 'error_report' | 'paper_assigned';
  title: string;
  message: string;
  recipient: string; // Contributor or College Rep address
  questionId?: number;
  paperId?: number;
  reportId?: number;
  timestamp: number;
  read: boolean;
}

class NotificationService {
  private baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const token = localStorage.getItem('blockchain_auth_token');
    
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Send notification to contributor when question is approved/rejected
  async notifyQuestionStatusChange(
    questionId: number,
    contributorAddress: string,
    status: 'approved' | 'rejected',
    reason?: string
  ): Promise<void> {
    try {
      const notification: Omit<Notification, 'id' | 'timestamp' | 'read'> = {
        type: status === 'approved' ? 'question_approved' : 'question_rejected',
        title: status === 'approved' ? 'Question Approved' : 'Question Rejected',
        message: status === 'approved' 
          ? `Your question #${questionId} has been approved and is now available for question papers.`
          : `Your question #${questionId} has been rejected. ${reason ? `Reason: ${reason}` : ''}`,
        recipient: contributorAddress,
        questionId
      };

      await this.makeRequest('/api/notifications', {
        method: 'POST',
        body: JSON.stringify(notification)
      });
    } catch (error) {
      console.error('Error sending notification:', error);
      // Don't throw error - notification failure shouldn't block the main action
    }
  }

  // Send notification to college rep when paper is assigned
  async notifyPaperAssignment(
    paperId: number,
    collegeRepAddress: string,
    paperTitle: string
  ): Promise<void> {
    try {
      const notification: Omit<Notification, 'id' | 'timestamp' | 'read'> = {
        type: 'paper_assigned',
        title: 'New Question Paper Assigned',
        message: `A new question paper "${paperTitle}" has been assigned to your college.`,
        recipient: collegeRepAddress,
        paperId
      };

      await this.makeRequest('/api/notifications', {
        method: 'POST',
        body: JSON.stringify(notification)
      });
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  // Send notification to contributor when error is reported on their question
  async notifyErrorReport(
    questionId: number,
    contributorAddress: string,
    reportDescription: string,
    reporterAddress: string
  ): Promise<void> {
    try {
      const notification: Omit<Notification, 'id' | 'timestamp' | 'read'> = {
        type: 'error_report',
        title: 'Error Reported on Your Question',
        message: `An error has been reported on your question #${questionId}: ${reportDescription}`,
        recipient: contributorAddress,
        questionId
      };

      await this.makeRequest('/api/notifications', {
        method: 'POST',
        body: JSON.stringify(notification)
      });
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  // Get notifications for a user
  async getUserNotifications(userAddress: string): Promise<Notification[]> {
    try {
      const data = await this.makeRequest(`/api/notifications/${userAddress}`);
      return data.data || [];
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return [];
    }
  }

  // Mark notification as read
  async markAsRead(notificationId: string): Promise<void> {
    try {
      await this.makeRequest(`/api/notifications/${notificationId}/read`, {
        method: 'PATCH'
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }

  // Mark all notifications as read for a user
  async markAllAsRead(userAddress: string): Promise<void> {
    try {
      await this.makeRequest(`/api/notifications/${userAddress}/read-all`, {
        method: 'PATCH'
      });
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  }
}

export const notificationService = new NotificationService();

export {}
