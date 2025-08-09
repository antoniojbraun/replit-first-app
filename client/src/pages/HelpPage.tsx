import { useState } from "react";
import { HelpCircle, CheckCircle, User, Shield, AlertTriangle, MessageCircle, Search } from "lucide-react";
import Button from "../components/Button";

const helpCategories = [
  {
    icon: CheckCircle,
    title: "Getting Started",
    description: "Learn the basics",
    color: "green",
  },
  {
    icon: User,
    title: "Account & Profile",
    description: "Manage your account",
    color: "blue",
  },
  {
    icon: Shield,
    title: "Security & Privacy",
    description: "Keep your data safe",
    color: "orange",
  },
  {
    icon: AlertTriangle,
    title: "Troubleshooting",
    description: "Fix common issues",
    color: "red",
  },
];

const faqs = [
  {
    question: "How do I reset my password?",
    answer: "You can reset your password by clicking \"Forgot password?\" on the login page or by going to your profile settings and selecting \"Send Password Reset Email\".",
  },
  {
    question: "How do I update my profile information?",
    answer: "Go to the Profile tab, edit your name and phone number in the form, and click \"Save Changes\". Your email address cannot be changed for security reasons.",
  },
  {
    question: "Is my data secure?",
    answer: "Yes, we use Firebase Authentication and Firestore with strict security rules. Your data is encrypted and only accessible by your authenticated account.",
  },
  {
    question: "Can I sign in with Google?",
    answer: "Yes, you can sign in or create an account using your Google account by clicking the \"Continue with Google\" button on the login or signup pages.",
  },
];

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const getColorClasses = (color: string) => {
    const classes = {
      green: "bg-green-100 text-green-600",
      blue: "bg-blue-100 text-blue-600",
      orange: "bg-orange-100 text-orange-600",
      red: "bg-red-100 text-red-600",
    };
    return classes[color as keyof typeof classes] || classes.blue;
  };

  const filteredFaqs = faqs.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <HelpCircle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Help & Support</h1>
          <p className="text-gray-600">Find answers and get assistance</p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="Search for help topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
              data-testid="input-search-help"
            />
            <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 transform -translate-y-1/2" />
          </div>
        </div>

        {/* Quick Help Categories */}
        <div className="space-y-3 mb-8">
          <h2 className="text-lg font-semibold text-gray-900">Quick Help</h2>
          
          <div className="space-y-2">
            {helpCategories.map((category, index) => {
              const Icon = category.icon;
              return (
                <button
                  key={index}
                  className="w-full flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200 hover:border-primary/30 transition-colors text-left"
                  data-testid={`category-${category.title.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getColorClasses(category.color)}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{category.title}</p>
                      <p className="text-sm text-gray-600">{category.description}</p>
                    </div>
                  </div>
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                </button>
              );
            })}
          </div>
        </div>

        {/* FAQs */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Frequently Asked Questions</h2>
          
          <div className="space-y-3">
            {filteredFaqs.map((faq, index) => (
              <details
                key={index}
                className="bg-white rounded-xl border border-gray-200 p-4"
                open={openFaq === index}
                onToggle={() => setOpenFaq(openFaq === index ? null : index)}
              >
                <summary
                  className="font-medium text-gray-900 cursor-pointer"
                  data-testid={`faq-question-${index}`}
                >
                  {faq.question}
                </summary>
                <p className="text-sm text-gray-600 mt-3" data-testid={`faq-answer-${index}`}>
                  {faq.answer}
                </p>
              </details>
            ))}
            
            {filteredFaqs.length === 0 && searchQuery && (
              <div className="text-center py-8">
                <p className="text-gray-500">No results found for "{searchQuery}"</p>
              </div>
            )}
          </div>
        </div>

        {/* Contact Support */}
        <div className="mt-8 bg-primary/5 rounded-xl p-6 text-center">
          <MessageCircle className="w-12 h-12 text-primary mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Still need help?</h3>
          <p className="text-gray-600 mb-4">Our support team is here to assist you</p>
          <Button className="bg-primary hover:bg-primary/90" data-testid="button-contact-support">
            Contact Support
          </Button>
        </div>
      </div>
    </div>
  );
}
