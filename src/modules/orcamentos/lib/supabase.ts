// O cliente da app principal é leve (só createClient) e usa a chave de sessão por omissão,
// por isso reutiliza-se: a sessão fica partilhada entre /orcamentos e o resto do site.
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase as clientePrincipal } from "@/integrations/supabase/client";

// entitlements ainda não consta dos tipos gerados; usa-se o cliente sem tipos.
export const supabase = clientePrincipal as unknown as SupabaseClient;
