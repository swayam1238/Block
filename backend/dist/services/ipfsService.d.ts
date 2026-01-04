export declare class IPFSService {
    mockMode: boolean;
    private ipfs;
    private ipfsGateway;
    constructor();
    uploadFile(fileBuffer: Buffer, fileName: string): Promise<string>;
    uploadJSON(data: any): Promise<string>;
    getFile(cid: string): Promise<Buffer>;
    getJSON(cid: string): Promise<any>;
    pinFile(cid: string): Promise<void>;
    unpinFile(cid: string): Promise<void>;
    deleteFile(cid: string): Promise<void>;
    getFileInfo(cid: string): Promise<any>;
    listDirectory(cid: string): Promise<any[]>;
    uploadQuestion(questionData: any): Promise<string>;
    uploadSyllabus(syllabusData: any): Promise<string>;
    uploadPaper(paperData: any): Promise<string>;
    uploadAnswerKey(answerKeyData: any): Promise<string>;
    uploadQuestionPaper(paperData: any): Promise<string>;
    uploadDiscussionMessage(messageData: any): Promise<string>;
    uploadErrorReport(reportData: any): Promise<string>;
    uploadUserProfile(profileData: any): Promise<string>;
    uploadContentAnalysis(analysisData: any): Promise<string>;
    uploadFeedback(feedbackData: any): Promise<string>;
    uploadNotification(notificationData: any): Promise<string>;
    uploadAuditLog(auditData: any): Promise<string>;
    uploadBackup(backupData: any): Promise<string>;
    restoreFromBackup(backupCid: string): Promise<any>;
    healthCheck(): Promise<boolean>;
    getStats(): Promise<any>;
}
export declare const ipfsService: IPFSService;
//# sourceMappingURL=ipfsService.d.ts.map