import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import UserProfile from '../profile/UserProfile';
import { authService } from '../../services/authService';
import { blockchainService } from '../../services/blockchainService';
import {
  FileText,
  Download,
  MessageSquare,
  AlertTriangle,
  Users,
  Calendar,
  Eye,
  LogOut,
  User,
  Loader2,
  Clock,
  CheckCircle
} from 'lucide-react';

// TypeScript interfaces
interface Stat {
  title: string;
  value: string;
  change: string;
  icon: any;
  color: string;
}

const CollegeRepDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stat[]>([
    { title: 'Available Papers', value: '0', change: '', icon: FileText, color: 'text-blue-500' },
    { title: 'Upcoming Papers', value: '0', change: '', icon: Calendar, color: 'text-yellow-500' },
    { title: 'Total Assigned', value: '0', change: '', icon: Download, color: 'text-green-500' }
  ]);
  const [scheduledPapers, setScheduledPapers] = useState<any[]>([]);
  const [loadingPapers, setLoadingPapers] = useState(false);
  const [downloadingPaper, setDownloadingPaper] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(Math.floor(Date.now() / 1000));
  const [newlyAvailablePapers, setNewlyAvailablePapers] = useState<string[]>([]);

  const [recentPapers, setRecentPapers] = useState<any[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Update current time every second for countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Math.floor(Date.now() / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Auto-refresh papers every 30 seconds to check for newly available papers
  useEffect(() => {
    if (activeTab === 'papers') {
      const refreshTimer = setInterval(() => {
        console.log('🔄 Auto-refreshing papers...');
        fetchScheduledPapers();
      }, 30000); // Refresh every 30 seconds

      return () => clearInterval(refreshTimer);
    }
  }, [activeTab]);

  // Check if any upcoming paper should now be available based on current time
  useEffect(() => {
    const nowAvailable = scheduledPapers.filter(paper => {
      return !paper.isAvailable && paper.scheduledTimestamp <= currentTime;
    });

    if (nowAvailable.length > 0) {
      console.log(`📢 ${nowAvailable.length} paper(s) now available! Refreshing...`);

      // Show notification for newly available papers
      const paperTitles = nowAvailable.map(p => p.title);
      setNewlyAvailablePapers(paperTitles);

      // Refresh the list
      fetchScheduledPapers();

      // Clear notification after 10 seconds
      setTimeout(() => {
        setNewlyAvailablePapers([]);
      }, 10000);
    }
  }, [currentTime, scheduledPapers]);

  // Fetch scheduled papers for this college
  const fetchScheduledPapers = async () => {
    const userAddress = user?.address || user?.walletAddress;
    if (!userAddress) return;

    try {
      setLoadingPapers(true);
      console.log(`📋 Fetching scheduled papers for college: ${userAddress}`);

      const response = await fetch(`http://localhost:5000/api/papers/scheduled/${userAddress}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch scheduled papers: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Scheduled papers:', result.data);

      setScheduledPapers(result.data || []);

      // Update stats
      const availableCount = result.data.filter((p: any) => p.isAvailable).length;
      const upcomingCount = result.data.filter((p: any) => !p.isAvailable).length;

      setStats([
        { title: 'Available Papers', value: availableCount.toString(), change: '', icon: FileText, color: 'text-blue-500' },
        { title: 'Upcoming Papers', value: upcomingCount.toString(), change: '', icon: Calendar, color: 'text-yellow-500' },
        { title: 'Total Assigned', value: result.data.length.toString(), change: '', icon: Download, color: 'text-green-500' },
        { title: 'Pending Reports', value: '0', change: '', icon: AlertTriangle, color: 'text-red-500' }
      ]);

    } catch (error) {
      console.error('❌ Error fetching scheduled papers:', error);
      alert('Error fetching scheduled papers: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoadingPapers(false);
    }
  };

  // Download paper from IPFS
  const downloadPaper = async (paperId: number, title: string) => {
    const userAddress = user?.address || user?.walletAddress;
    if (!userAddress) return;

    try {
      setDownloadingPaper(paperId);
      console.log(`📥 Downloading paper ${paperId}...`);

      const response = await fetch(
        `http://localhost:5000/api/papers/download/${paperId}?collegeAddress=${userAddress}`
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(errorData.message || 'Failed to download paper');
      }

      const result = await response.json();
      console.log('✅ Paper downloaded:', result.data);

      // Generate PDF from paper content
      generatePaperPDF(result.data.paper, title);

      alert('Paper downloaded successfully!');
    } catch (error) {
      console.error('❌ Error downloading paper:', error);
      alert('Error downloading paper: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setDownloadingPaper(null);
    }
  };

  // Generate PDF from paper content
  const generatePaperPDF = (paper: any, filename: string) => {
    import('jspdf').then(({ default: jsPDF }) => {
      const doc = new jsPDF();

      // Title
      doc.setFontSize(22);
      doc.setTextColor(40, 40, 40);
      doc.text(paper.title || 'Question Paper', 105, 20, { align: 'center' });

      // Header Info
      doc.setFontSize(12);
      doc.setTextColor(80, 80, 80);

      const subjectText = paper.subjectCode
        ? `Subject Code: ${paper.subjectCode}`
        : `Subject ID: ${paper.subjectId || 'N/A'}`;

      doc.text(subjectText, 20, 35);
      doc.text(`Total Marks: ${paper.totalMarks || 0}`, 20, 42);
      doc.text(`Duration: ${paper.duration || 0} minutes`, 140, 42);

      doc.line(20, 48, 190, 48); // Horizontal line

      // Questions
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text('Questions:', 20, 60);

      doc.setFontSize(11);
      let yPos = 70;

      if (paper.questions && paper.questions.length > 0) {
        paper.questions.forEach((q: any, idx: number) => {
          // Check for page break
          if (yPos > 270) {
            doc.addPage();
            yPos = 20;
          }

          const questionText = `${idx + 1}. ${q.content || q.question || 'Question content missing'}`;
          const marksText = `(${q.marks || 0} marks)`;

          // Split text to fit width
          const splitText = doc.splitTextToSize(questionText, 150);
          doc.text(splitText, 20, yPos);

          // Add marks on the right
          doc.text(marksText, 175, yPos);

          yPos += (splitText.length * 7) + 5; // Adjust spacing based on lines
        });
      } else {
        doc.setTextColor(200, 0, 0);
        doc.text('No questions found in this paper file.', 20, yPos);
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('Note: This might be an older paper format. Please contact admin to regenerate.', 20, yPos + 10);
      }

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.setTextColor(150, 150, 150);
        doc.text(`Page ${i} of ${pageCount}`, 105, 290, { align: 'center' });
      }

      doc.save(`${filename.replace(/\s+/g, '_')}.pdf`);
    }).catch(err => {
      console.error('Failed to load jsPDF', err);
      alert('Failed to generate PDF. Please try again.');
    });
  };

  // Calculate time remaining until paper is available
  const getTimeRemaining = (scheduledTimestamp: number) => {
    const remaining = scheduledTimestamp - currentTime;
    if (remaining <= 0) return null;

    const days = Math.floor(remaining / (24 * 60 * 60));
    const hours = Math.floor((remaining % (24 * 60 * 60)) / (60 * 60));
    const minutes = Math.floor((remaining % (60 * 60)) / 60);
    const seconds = remaining % 60;

    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };



  // Fetch real data from blockchain
  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch scheduled papers
      await fetchScheduledPapers();



    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="flex h-screen bg-gray-900">
      {/* Sidebar */}
      <nav className="bg-gray-800 min-h-screen w-64 p-4">
        <div className="mb-8">
          <h1 className="text-xl font-bold text-white">College Panel</h1>
          <p className="text-gray-400 text-sm">Representative Access</p>
        </div>

        <div className="space-y-2">
          <Button
            variant="ghost"
            className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700"
            onClick={() => setActiveTab('dashboard')}
          >
            <FileText className="w-4 h-4 mr-3" />
            Dashboard
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700"
            onClick={() => setActiveTab('papers')}
          >
            <FileText className="w-4 h-4 mr-3" />
            Question Papers
          </Button>

          <Button
            variant="ghost"
            className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700"
            onClick={() => setActiveTab('profile')}
          >
            <User className="w-4 h-4 mr-3" />
            Profile
          </Button>

          {/* Logout Button */}
          <div className="pt-4 border-t border-gray-700">
            <Button
              variant="ghost"
              className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-3" /> Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="flex-1 overflow-auto">
        <div className="p-6">
          {/* Header with User Info and Logout */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">College Representative Dashboard</h1>
              <p className="text-gray-400">Welcome back, {user?.name || 'Representative'}! Access question papers, manage downloads, and participate in discussions</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-white font-medium">College Representative</p>
                <p className="text-gray-400 text-sm">Institutional Access</p>
              </div>
              <Button
                variant="outline"
                className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'dashboard' && (
            <>
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
                    <p className="text-gray-400">Loading dashboard data...</p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {stats.map((stat, index) => (
                      <Card key={index} className="bg-gray-800 border-gray-700">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-gray-400">{stat.title}</p>
                              <p className="text-2xl font-bold text-white">{stat.value}</p>
                              {stat.change && <p className="text-sm text-green-400">{stat.change}</p>}
                            </div>
                            <div className={`p-3 rounded-full bg-gray-700 ${stat.color}`}>
                              <stat.icon className="h-6 w-6" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Quick Actions and Recent Papers */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader>
                        <CardTitle className="text-white">Quick Actions</CardTitle>
                        <CardDescription className="text-gray-400">Common tasks and shortcuts</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <Button onClick={() => setActiveTab('papers')} className="w-full">
                            <FileText className="h-4 w-4 mr-2" />
                            View Question Papers
                          </Button>

                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gray-800 border-gray-700">
                      <CardHeader>
                        <CardTitle className="text-white">Recent Question Papers</CardTitle>
                        <CardDescription className="text-gray-400">Latest available papers</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {recentPapers.map((paper) => (
                            <div key={paper.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-700">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">{paper.title}</p>
                                <p className="text-xs text-gray-400">{paper.subject} • {paper.date}</p>
                                <div className="flex items-center space-x-2 mt-1">
                                  <Badge variant="secondary" className="text-xs">
                                    {paper.status}
                                  </Badge>
                                  <span className="text-xs text-gray-400">{paper.downloads} downloads</span>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Button size="sm" variant="outline" onClick={() => setActiveTab('papers')}>
                                  <Eye className="h-3 w-3" />
                                </Button>
                                <Button size="sm" onClick={() => setActiveTab('downloads')}>
                                  <Download className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Recent Activities */}
                  <Card className="bg-gray-800 border-gray-700">
                    <CardHeader>
                      <CardTitle className="text-white">Recent Activities</CardTitle>
                      <CardDescription className="text-gray-400">Your latest actions and interactions</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {recentActivities.map((activity) => (
                          <div key={activity.id} className="flex items-center space-x-3 p-3 rounded-lg bg-gray-700">
                            <div className={`p-2 rounded-full ${activity.type === 'download' ? 'bg-green-500' :
                              activity.type === 'error' ? 'bg-red-500' :
                                activity.type === 'discussion' ? 'bg-blue-500' : 'bg-purple-500'
                              }`}>
                              {activity.type === 'download' && <Download className="h-3 w-3 text-white" />}
                              {activity.type === 'error' && <AlertTriangle className="h-3 w-3 text-white" />}
                              {activity.type === 'discussion' && <MessageSquare className="h-3 w-3 text-white" />}
                              {activity.type === 'share' && <Users className="h-3 w-3 text-white" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white truncate">{activity.action}</p>
                              <p className="text-xs text-gray-400">
                                {activity.paper} • {activity.time}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </>
          )}

          {activeTab === 'papers' && (
            <div className="bg-gray-800 border-gray-700 rounded-lg p-6">
              {/* Notification Banner for Newly Available Papers */}
              {newlyAvailablePapers.length > 0 && (
                <div className="mb-6 bg-green-900/50 border-2 border-green-500 rounded-lg p-4 animate-pulse">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-6 w-6 text-green-400" />
                    <div>
                      <h3 className="text-lg font-bold text-green-400">New Paper(s) Available!</h3>
                      <p className="text-green-300 text-sm">
                        {newlyAvailablePapers.length === 1
                          ? `"${newlyAvailablePapers[0]}" is now available for download.`
                          : `${newlyAvailablePapers.length} papers are now available for download.`
                        }
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">Scheduled Question Papers</h2>
                  <p className="text-gray-400">Papers assigned to your institution. Download available after scheduled time.</p>
                </div>
                <Button onClick={fetchScheduledPapers} variant="outline" disabled={loadingPapers}>
                  {loadingPapers ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Refreshing...
                    </>
                  ) : (
                    'Refresh'
                  )}
                </Button>
              </div>

              {loadingPapers ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
              ) : scheduledPapers.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">No scheduled papers found</p>
                  <p className="text-gray-500 text-sm mt-2">Papers scheduled by admins will appear here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Available Papers */}
                  {scheduledPapers.filter(p => p.isAvailable).length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-green-400 mb-3 flex items-center">
                        <CheckCircle className="h-5 w-5 mr-2" />
                        Available Now ({scheduledPapers.filter(p => p.isAvailable).length})
                      </h3>
                      {scheduledPapers
                        .filter(p => p.isAvailable)
                        .map((paper) => (
                          <Card key={paper.id} className="bg-gray-700 border-green-500/30 mb-3">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-3">
                                    <Badge className="bg-green-600 text-white">Available</Badge>
                                    <h3 className="text-white font-semibold text-lg">{paper.title}</h3>
                                  </div>
                                  <div className="mt-2 text-sm text-gray-300 space-y-1">
                                    <p><strong>Subject ID:</strong> {paper.subjectId}</p>
                                    <p><strong>Total Marks:</strong> {paper.totalMarks} | <strong>Duration:</strong> {paper.duration} minutes</p>
                                    <p><strong>Scheduled For:</strong> {new Date(paper.scheduledDate).toLocaleString()}</p>
                                    <p className="text-green-400"><strong>Status:</strong> Ready to download</p>
                                  </div>
                                </div>
                                <Button
                                  onClick={() => downloadPaper(paper.id, paper.title)}
                                  disabled={downloadingPaper === paper.id}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  {downloadingPaper === paper.id ? (
                                    <>
                                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                      Downloading...
                                    </>
                                  ) : (
                                    <>
                                      <Download className="h-4 w-4 mr-2" />
                                      Download
                                    </>
                                  )}
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                    </div>
                  )}

                  {/* Upcoming Papers */}
                  {scheduledPapers.filter(p => !p.isAvailable).length > 0 && (
                    <div className="mt-6">
                      <h3 className="text-lg font-semibold text-yellow-400 mb-3 flex items-center">
                        <Clock className="h-5 w-5 mr-2" />
                        Upcoming ({scheduledPapers.filter(p => !p.isAvailable).length})
                      </h3>
                      {scheduledPapers
                        .filter(p => !p.isAvailable)
                        .sort((a, b) => a.scheduledTimestamp - b.scheduledTimestamp) // Sort by scheduled time
                        .map((paper) => {
                          const timeRemaining = getTimeRemaining(paper.scheduledTimestamp);
                          const isAvailableSoon = (paper.scheduledTimestamp - currentTime) < 300; // Less than 5 minutes
                          const scheduledTime = new Date(paper.scheduledDate);

                          return (
                            <Card key={paper.id} className={`bg-gray-700 ${isAvailableSoon ? 'border-orange-500/50' : 'border-yellow-500/30'} mb-3`}>
                              <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-3">
                                      {isAvailableSoon ? (
                                        <Badge className="bg-orange-600 text-white animate-pulse">Available Soon!</Badge>
                                      ) : (
                                        <Badge className="bg-yellow-600 text-white">Upcoming</Badge>
                                      )}
                                      <h3 className="text-white font-semibold text-lg">{paper.title}</h3>
                                    </div>
                                    <div className="mt-2 text-sm text-gray-300 space-y-1">
                                      <p><strong>Subject ID:</strong> {paper.subjectId}</p>
                                      <p><strong>Total Marks:</strong> {paper.totalMarks} | <strong>Duration:</strong> {paper.duration} minutes</p>
                                      <p><strong>Scheduled For:</strong> {scheduledTime.toLocaleString()}</p>
                                      <p className={isAvailableSoon ? 'text-orange-400 font-bold' : 'text-yellow-400'}>
                                        <strong>Available in:</strong> {timeRemaining || 'Calculating...'}
                                        {isAvailableSoon && ' - Refreshing automatically...'}
                                      </p>
                                    </div>
                                  </div>
                                  <Button
                                    disabled
                                    variant="outline"
                                    className="border-gray-600 text-gray-400 cursor-not-allowed"
                                  >
                                    <Clock className="h-4 w-4 mr-2" />
                                    Not Yet Available
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}



          {activeTab === 'profile' && (
            <div className="bg-gray-900">
              <UserProfile />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CollegeRepDashboard;
