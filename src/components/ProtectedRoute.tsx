import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Contas criadas por uma compra do módulo de orçamentos não usam a app completa:
  // navegação completa porque /orcamentos é outra entrada (orcamentos.html).
  const soOrcamentos = user?.app_metadata?.escopo === 'orcamentos';
  useEffect(() => {
    if (soOrcamentos) window.location.replace('/orcamentos/');
  }, [soOrcamentos]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    // Redirect to auth page but save the attempted location
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (soOrcamentos) return null;

  return <>{children}</>;
}
