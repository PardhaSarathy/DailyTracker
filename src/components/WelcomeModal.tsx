/**
 * Welcome Modal
 * 
 * First-time user onboarding with app philosophy explanation.
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Check, Calendar, TrendingUp, Heart } from 'lucide-react';

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const features = [
  {
    icon: Calendar,
    title: 'Track Days, Not Just Habits',
    description: 'Each day is a complete picture of your life, not just a checklist.',
  },
  {
    icon: TrendingUp,
    title: 'Consistency Over Perfection',
    description: 'Missing one habit doesn\'t fail your day. Weighted scoring rewards effort.',
  },
  {
    icon: Heart,
    title: 'No Guilt, No Anxiety',
    description: 'Rest days are built in. Your streak continues even after a missed day.',
  },
];

export function WelcomeModal({ isOpen, onClose }: WelcomeModalProps) {
  const [step, setStep] = useState(0);

  const handleNext = () => {
    if (step < features.length - 1) {
      setStep(step + 1);
    } else {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="mx-auto w-14 h-14 rounded-full bg-[#8da48a] flex items-center justify-center mb-3">
            <span className="text-white text-xl font-serif">D</span>
          </div>
          <DialogTitle className="font-serif text-xl text-center">
            Daily Tracker
          </DialogTitle>
          <DialogDescription className="text-center text-sm">
            Your personal operating system
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-2">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const isActive = index === step;
            const isPast = index < step;

            return (
              <div
                key={index}
                className={`flex items-start gap-3 p-3 rounded-lg transition-all duration-300 ${
                  isActive ? 'bg-[#e8f0e7]' : isPast ? 'opacity-50' : 'opacity-30'
                }`}
              >
                <div className={`p-1.5 rounded-lg flex-shrink-0 ${
                  isActive ? 'bg-[#8da48a]' : 'bg-gray-200'
                }`}>
                  {isPast ? (
                    <Check className="w-4 h-4 text-white" />
                  ) : (
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                  )}
                </div>
                <div>
                  <h3 className="font-medium text-sm text-[#2c2c2c]">{feature.title}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{feature.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 border-gray-200 text-sm"
          >
            Skip
          </Button>
          <Button
            onClick={handleNext}
            className="flex-1 bg-[#8da48a] hover:bg-[#6b8069] text-white text-sm"
          >
            {step < features.length - 1 ? 'Next' : 'Start'}
          </Button>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-1.5 mt-3">
          {features.map((_, index) => (
            <div
              key={index}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                index === step ? 'bg-[#8da48a] w-4' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
