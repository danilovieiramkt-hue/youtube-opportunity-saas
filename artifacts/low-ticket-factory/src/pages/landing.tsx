import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { motion } from "framer-motion";
import { Play, Zap, TrendingUp, ChevronRight, Youtube, FileText, DollarSign } from "lucide-react";

export default function Landing() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isLoading, isAuthenticated, setLocation]);

  if (isLoading) return null;

  const features = [
    {
      icon: <Youtube className="w-6 h-6 text-red-500" />,
      title: "Análise Profunda do YouTube",
      description: "Nossa IA assiste o vídeo, analisa a descrição e escaneia os comentários para extrair as verdadeiras dores e desejos da audiência."
    },
    {
      icon: <Zap className="w-6 h-6 text-primary" />,
      title: "Ideias Validadas (R$17-R$47)",
      description: "Gere instantaneamente 10 ideias de infoprodutos 'low-ticket' altamente conversíveis: PDFs, scripts, planilhas e mini-cursos."
    },
    {
      icon: <FileText className="w-6 h-6 text-blue-400" />,
      title: "Copywriting Automático",
      description: "Com um clique, crie uma página de vendas completa com headlines persuasivas, benefícios e quebra de objeções baseadas na dor do cliente."
    }
  ];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Abstract dark background" 
            className="w-full h-full object-cover opacity-50 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8 box-glow"
          >
            <Zap className="w-4 h-4" />
            <span>SaaS movido a Inteligência Artificial</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold font-display tracking-tight text-white max-w-4xl mx-auto leading-tight"
          >
            Transforme vídeos virais em produtos de <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400 text-glow">R$17 a R$47</span>.
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6 text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
          >
            Cole o link de qualquer vídeo do YouTube. Nossa IA analisa o conteúdo e os comentários para gerar ideias de produtos low-ticket validados e a copy da página de vendas.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <button
              onClick={login}
              className="px-8 py-4 w-full sm:w-auto rounded-full bg-gradient-to-r from-primary to-blue-600 text-white font-bold text-lg hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(124,58,237,0.4)] transition-all duration-300 flex items-center justify-center gap-2 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
              <span className="relative z-10 flex items-center gap-2">
                Começar Gratuitamente <ChevronRight className="w-5 h-5" />
              </span>
            </button>
            <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
              <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </div>
              Nenhum cartão necessário
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold font-display text-white mb-4">Como funciona a Máquina de Low Ticket?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Em menos de 60 segundos, você vai da URL de um vídeo para um produto digital pronto para vender.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="glass-card p-8 rounded-3xl"
              >
                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 shadow-lg">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Decorative Image */}
      <div className="fixed top-1/3 right-10 opacity-30 mix-blend-screen pointer-events-none w-96 h-96 hidden lg:block blur-sm">
         <img src={`${import.meta.env.BASE_URL}images/abstract-shape.png`} alt="Abstract Shape" className="w-full h-full object-contain animate-[spin_60s_linear_infinite]" />
      </div>
    </div>
  );
}
