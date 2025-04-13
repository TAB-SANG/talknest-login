
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { PasswordChangeForm } from '@/components/profile/PasswordChangeForm';
import { MembershipPlans } from '@/components/membership/MembershipPlans';
import { CharacterUsageDisplay } from '@/components/CharacterUsageDisplay';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

export default function Profile() {
  const navigate = useNavigate();
  const [isMembershipOpen, setIsMembershipOpen] = useState(false);
  
  const handleBack = () => {
    navigate('/');
  };
  
  return (
    <div className="container max-w-6xl py-6 space-y-8">
      <div className="flex items-center justify-between">
        <Button 
          variant="ghost" 
          className="flex items-center gap-1 mb-2" 
          onClick={handleBack}
        >
          <ChevronLeft className="h-4 w-4" />
          <span>返回</span>
        </Button>
        <h1 className="text-2xl font-bold">个人中心</h1>
        <div className="w-[100px]"></div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <ProfileForm />
          <PasswordChangeForm />
          <MembershipPlans 
            open={isMembershipOpen}
            onOpenChange={setIsMembershipOpen}
          />
        </div>
        
        <div className="space-y-6">
          <CharacterUsageDisplay />
          <Button 
            className="w-full" 
            onClick={() => setIsMembershipOpen(true)}
          >
            升级会员
          </Button>
        </div>
      </div>
    </div>
  );
}
