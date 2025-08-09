import { useAuth } from "../hooks/useAuth";
import { useUserDoc } from "../hooks/useUserDoc";
import Hero from "../components/home/Hero";
import GuestCTA from "../components/home/GuestCTA";
import StatusCard from "../components/home/StatusCard";
import QuickActions from "../components/home/QuickActions";
import EmptyState from "../components/home/EmptyState";
import LoadingSkeleton from "../components/home/LoadingSkeleton";

export default function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const { userDoc, loading: docLoading } = useUserDoc(user?.uid);

  // Estados derivados
  const isLoggedIn = !!user;
  const profileComplete = Boolean(userDoc?.name && userDoc?.phone);
  const displayName = user?.displayName || userDoc?.name || user?.email?.split('@')[0] || 'Visitante';
  const avatar = displayName.charAt(0).toUpperCase();

  // Formatação da data
  const formatDate = (timestamp: any): string => {
    if (!timestamp) return "Nunca";
    
    let date: Date;
    if (timestamp.toDate && typeof timestamp.toDate === 'function') {
      date = timestamp.toDate();
    } else if (timestamp instanceof Date) {
      date = timestamp;
    } else if (typeof timestamp === 'string' || typeof timestamp === 'number') {
      date = new Date(timestamp);
    } else {
      return "Nunca";
    }
    
    return date.toLocaleString('pt-BR');
  };

  const lastUpdated = formatDate(userDoc?.updatedAt);

  // Loading state
  if (authLoading || (isLoggedIn && docLoading)) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 dark:bg-neutral-900 px-4 pb-20">
      <div className="pt-8">
        {/* Header/Hero */}
        <Hero 
          displayName={displayName}
          isLoggedIn={isLoggedIn}
          avatar={avatar}
        />

        {/* Conteúdo baseado no status do usuário */}
        <div className="space-y-8">
          {isLoggedIn ? (
            <>
              {/* Card de Status do Usuário */}
              <StatusCard
                profileComplete={profileComplete}
                email={user.email || ""}
                lastUpdated={lastUpdated}
              />

              {/* Ações Rápidas */}
              <QuickActions />

              {/* Estado Vazio (Placeholder) */}
              <EmptyState />
            </>
          ) : (
            /* CTA para usuários não logados */
            <GuestCTA />
          )}
        </div>
      </div>
    </div>
  );
}
