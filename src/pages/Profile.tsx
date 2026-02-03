/**
 * Profile Page
 * 
 * User profile and app settings.
 */

import { useState } from 'react';
import { Download, Upload, Trash2, LogOut, Flame, Calendar, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { User } from '@/types';
import type { StreakInfo } from '@/hooks/useStreak';

interface ProfilePageProps {
  user: User | null;
  streakInfo: StreakInfo;
  onLogout: () => void;
  onExportData: () => string;
  onImportData: (data: string) => boolean;
  onClearData: () => void;
}

export function ProfilePage({
  user,
  streakInfo,
  onLogout,
  onExportData,
  onImportData,
  onClearData,
}: ProfilePageProps) {
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [importError, setImportError] = useState('');

  const handleExport = () => {
    const data = onExportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = onImportData(content);
      if (success) {
        setImportError('');
        alert('Data imported successfully!');
        window.location.reload();
      } else {
        setImportError('Failed to import data. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleClearData = () => {
    onClearData();
    setShowClearDialog(false);
    onLogout();
  };

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <h1 className="font-serif text-2xl font-semibold text-[#2c2c2c]">
            Profile
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* User Info */}
        <Card className="border-0 shadow-sm bg-white">
          <CardHeader>
            <CardTitle className="font-serif text-base font-medium text-[#2c2c2c]">
              Account
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#8da48a] flex items-center justify-center">
                <span className="text-white text-xl font-serif">
                  {user?.email?.charAt(0).toUpperCase() || 'U'}
                </span>
              </div>
              <div>
                <p className="font-medium text-[#2c2c2c]">{user?.email || 'Guest'}</p>
                <p className="text-sm text-gray-400">
                  Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : new Date().toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Streak Stats */}
        <Card className="border-0 shadow-sm bg-white">
          <CardHeader>
            <CardTitle className="font-serif text-base font-medium text-[#2c2c2c]">
              Your Progress
            </CardTitle>
            <CardDescription>
              Consistency over perfection
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <StreakCard
                icon={Flame}
                label="Current Streak"
                value={streakInfo.currentStreak}
                subtext="days"
                color="bg-orange-100 text-orange-600"
              />
              <StreakCard
                icon={Target}
                label="Best Streak"
                value={streakInfo.longestStreak}
                subtext="days"
                color="bg-[#e8f0e7] text-[#6b8069]"
              />
              <StreakCard
                icon={Calendar}
                label="Total Days"
                value={streakInfo.totalActiveDays}
                subtext="tracked"
                color="bg-blue-100 text-blue-600"
              />
              <StreakCard
                icon={Calendar}
                label="This Week"
                value={`${streakInfo.weeklyConsistency}/7`}
                subtext="days"
                color="bg-purple-100 text-purple-600"
              />
            </div>
            
            {streakInfo.currentStreak === 0 && streakInfo.totalActiveDays > 0 && (
              <p className="mt-4 text-sm text-gray-500 text-center">
                No active streak. Start tracking today to build one!
              </p>
            )}
            
            {streakInfo.totalActiveDays === 0 && (
              <p className="mt-4 text-sm text-gray-500 text-center">
                Welcome! Start tracking your habits to see your progress.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card className="border-0 shadow-sm bg-white">
          <CardHeader>
            <CardTitle className="font-serif text-base font-medium text-[#2c2c2c]">
              Data
            </CardTitle>
            <CardDescription>
              Backup or restore your data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleExport}
                className="flex-1 border-gray-200 hover:bg-gray-50"
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <label className="flex-1">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  className="w-full border-gray-200 hover:bg-gray-50"
                  asChild
                >
                  <span>
                    <Upload className="w-4 h-4 mr-2" />
                    Import
                  </span>
                </Button>
              </label>
            </div>
            {importError && (
              <p className="text-sm text-red-500 bg-red-50 p-3 rounded-lg">
                {importError}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-0 shadow-sm bg-red-50/50">
          <CardHeader>
            <CardTitle className="font-serif text-base font-medium text-red-600">
              Danger Zone
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              onClick={() => setShowClearDialog(true)}
              className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All Data
            </Button>
          </CardContent>
        </Card>

        {/* Logout */}
        <Button
          onClick={onLogout}
          variant="outline"
          className={cn(
            "w-full border-gray-200 text-gray-600 hover:bg-gray-50",
            "lg:hidden"
          )}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </main>

      {/* Clear Data Dialog */}
      <Dialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-red-600">
              Clear All Data?
            </DialogTitle>
            <DialogDescription>
              This will permanently delete all your habits and daily logs.
              This action cannot be undone. Consider exporting your data first.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-3">
            <Button
              variant="outline"
              onClick={() => setShowClearDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleClearData}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Yes, Clear Everything
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Streak card component
function StreakCard({ 
  icon: Icon, 
  label, 
  value, 
  subtext,
  color 
}: { 
  icon: typeof Flame;
  label: string;
  value: number | string;
  subtext: string;
  color: string;
}) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center mb-2`}>
        <Icon className="w-4 h-4" />
      </div>
      <p className="text-[10px] text-gray-400 uppercase tracking-wider">{label}</p>
      <p className="text-xl font-semibold text-[#2c2c2c]">{value}</p>
      <p className="text-[10px] text-gray-400">{subtext}</p>
    </div>
  );
}
