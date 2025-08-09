import { useAuth } from "../hooks/useAuth";
import { useUserDoc } from "../hooks/useUserDoc";
import { Link } from "wouter";
import { Shield, User, CheckCircle } from "lucide-react";
import Button from "../components/Button";

export default function HomePage() {
  const { user } = useAuth();
  const { userDoc } = useUserDoc(user?.uid);

  const greeting = user
    ? `Hello, ${userDoc?.name || user.displayName || user.email}`
    : "Please sign in to continue";

  return (
    <div className="p-6">
      <div className="max-w-md mx-auto">
        {/* Welcome Section */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            {user ? "Welcome back!" : "Welcome to SecureApp"}
          </h2>
          <p className="text-gray-600" data-testid="greeting-text">
            {greeting}
          </p>
        </div>

        {user ? (
          <>
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Profile</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {userDoc?.name ? "Complete" : "Incomplete"}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Security</p>
                    <p className="text-lg font-semibold text-gray-900">Strong</p>
                  </div>
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Shield className="w-4 h-4 text-blue-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
              <Link href="/profile">
                <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200 hover:border-primary/30 transition-colors cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Edit Profile</p>
                      <p className="text-sm text-gray-600">Update your information</p>
                    </div>
                  </div>
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                </div>
              </Link>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <Link href="/login">
              <Button className="w-full" data-testid="button-login">
                Sign In
              </Button>
            </Link>
            <Link href="/signup">
              <Button variant="outline" className="w-full" data-testid="button-signup">
                Create Account
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
