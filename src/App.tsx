/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, useScroll, useTransform, AnimatePresence } from "motion/react";
import React, { useEffect, useState, useRef } from "react";
import { 
  Plane, 
  Rocket, 
  Cpu, 
  Code, 
  DraftingCompass, 
  Wind, 
  Navigation, 
  Linkedin, 
  Mail, 
  Phone, 
  ChevronRight,
  Award,
  Layers,
  Activity,
  User,
  Lightbulb,
  CheckCircle2,
  Lock,
  LogOut,
  Send,
  Loader2,
  FileText,
  ExternalLink,
  MessageSquare
} from "lucide-react";
import { 
  googleSignIn, 
  initAuth, 
  logout, 
  submitContactMessage, 
  listGoogleForms,
  GoogleForm
} from "./lib/firebase";
import { User as FirebaseUser } from "firebase/auth";

// --- Components ---

const GoogleSignInButton = ({ onClick, loading }: { onClick: () => void, loading?: boolean }) => (
  <button onClick={onClick} disabled={loading} className="gsi-material-button clickable backdrop-blur-sm bg-white/5 hover:bg-white/10 border border-white/10">
    <div className="gsi-material-button-state"></div>
    <div className="gsi-material-button-content-wrapper">
      <div className="gsi-material-button-icon">
        <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
          <path fill="none" d="M0 0h48v48H0z"></path>
        </svg>
      </div>
      <span className="gsi-material-button-contents font-mono text-xs uppercase tracking-widest text-white">
        {loading ? "Authenticating..." : "Sign in with Google"}
      </span>
    </div>
  </button>
);

const CustomCursor = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "A" || 
        target.tagName === "BUTTON" || 
        target.closest(".clickable") ||
        target.closest("button") ||
        target.closest("a")
      ) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseover", handleMouseOver);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, []);

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 w-8 h-8 rounded-full border-2 border-aerospace-accent pointer-events-none z-50 mix-blend-screen hidden md:block"
        animate={{
          x: mousePosition.x - 16,
          y: mousePosition.y - 16,
          scale: isHovering ? 2.5 : 1,
          backgroundColor: isHovering ? "rgba(56, 189, 248, 0.2)" : "rgba(56, 189, 248, 0)",
        }}
        transition={{ type: "spring", damping: 30, stiffness: 400, mass: 0.5 }}
      />
      <motion.div
        className="fixed top-0 left-0 w-1.5 h-1.5 bg-aerospace-accent rounded-full pointer-events-none z-50 hidden md:block"
        animate={{
          x: mousePosition.x - 3,
          y: mousePosition.y - 3,
        }}
        transition={{ type: "spring", damping: 20, stiffness: 800, mass: 0.1 }}
      />
    </>
  );
};

const SectionHeading = ({ children, icon: Icon, subtitle }: { children: React.ReactNode; icon: any; subtitle?: string }) => (
  <div className="mb-12 relative">
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className="flex items-center gap-4 mb-2"
    >
      <div className="p-2 rounded-lg bg-aerospace-accent/10 border border-aerospace-accent/20">
        <Icon className="w-6 h-6 text-aerospace-accent" />
      </div>
      <h2 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-white uppercase">
        {children}
      </h2>
    </motion.div>
    {subtitle && (
      <motion.p 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 0.6 }}
        viewport={{ once: true }}
        className="text-slate-400 font-mono text-sm ml-14"
      >
        // {subtitle}
      </motion.p>
    )}
  </div>
);

const ProjectCard = ({ title, role, result, description, tags, index }: { 
  title: string; 
  role: string; 
  result?: string; 
  description: string[]; 
  tags: string[];
  index: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
    className="glass glass-hover p-6 rounded-2xl relative overflow-hidden group"
  >
    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
      <DraftingCompass className="w-24 h-24" />
    </div>
    
    <div className="flex flex-wrap gap-2 mb-4">
      {tags.map((tag) => (
        <span key={tag} className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-aerospace-accent/10 border border-aerospace-accent/20 text-aerospace-accent">
          {tag}
        </span>
      ))}
    </div>

    <h3 className="text-xl font-display font-bold text-white mb-2 group-hover:text-aerospace-accent transition-colors">
      {title}
    </h3>
    <p className="text-aerospace-accent/80 font-medium text-sm mb-4 uppercase tracking-wide">
      {role} {result && <span className="text-white/50 ml-2">[{result}]</span>}
    </p>
    
    <div className="space-y-2 mb-6">
      {description.map((point, i) => (
        <p key={i} className="text-slate-400 text-sm leading-relaxed flex gap-3">
          <span className="text-aerospace-accent shrink-0 mt-1.5 w-1 h-1 rounded-full bg-current" />
          {point}
        </p>
      ))}
    </div>

    <div className="mt-auto pt-4 border-t border-white/5 flex justify-between items-center">
      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
        Mission Block v2.0
      </span>
      <ChevronRight className="w-4 h-4 text-slate-600 group-hover:translate-x-1 group-hover:text-aerospace-accent transition-all" />
    </div>
  </motion.div>
);

const SkillBadge = ({ name, level }: { name: string; level: number }) => (
  <motion.div 
    whileHover={{ scale: 1.05 }}
    className="glass p-4 rounded-xl flex items-center justify-between group clickable"
  >
    <span className="font-mono text-sm group-hover:text-aerospace-accent transition-colors">{name}</span>
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <div 
          key={i} 
          className={`h-1.5 w-4 rounded-full transition-all duration-500 ${
            i <= level ? 'bg-aerospace-accent shadow-[0_0_8px_var(--color-aerospace-accent)]' : 'bg-white/10'
          }`}
          style={{ transitionDelay: `${i * 100}ms` }}
        />
      ))}
    </div>
  </motion.div>
);

export default function App() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const yParallax = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const opacityFade = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  // --- Auth & Workspace ---
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [forms, setForms] = useState<GoogleForm[]>([]);
  const [isLoadingForms, setIsLoadingForms] = useState(false);

  // --- Contact Form ---
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setUser(user);
        setAccessToken(token);
        loadForms(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        loadForms(result.accessToken);
      }
    } catch (err) {
      console.error("Login failed:", err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    setForms([]);
  };

  const loadForms = async (token: string) => {
    setIsLoadingForms(true);
    try {
      const formsList = await listGoogleForms(token);
      setForms(formsList);
    } catch (err) {
      console.error("Failed to load forms:", err);
    } finally {
      setIsLoadingForms(false);
    }
  };

  const handleSubmitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await submitContactMessage(contactName, contactEmail, contactMessage);
      setSubmitSuccess(true);
      setContactName("");
      setContactEmail("");
      setContactMessage("");
      setTimeout(() => setSubmitSuccess(false), 5000);
    } catch (err) {
      console.error("Submission failed:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div ref={containerRef} className="min-h-screen font-sans">
      <CustomCursor />

      {/* --- Background --- */}
      <div className="fixed inset-0 z-[-1] pointer-events-none">
        <div className="absolute inset-0 bg-aerospace-950" />
        <div className="absolute inset-0 grid-pattern opacity-20" />
        <div className="absolute top-[-10%] right-[10%] w-[500px] h-[500px] bg-aerospace-accent/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[20%] left-[-5%] w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px]" />
      </div>

      {/* --- Navigation --- */}
      <nav className="fixed top-0 left-0 w-full z-40 glass border-t-0 border-x-0">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded bg-aerospace-accent flex items-center justify-center text-aerospace-950 font-display font-black text-lg">
              W
            </div>
            <span className="font-display font-medium tracking-tight text-white hidden sm:block">
              WISDOM MARUFU
            </span>
          </motion.div>
          <div className="flex gap-8 items-center text-xs font-mono uppercase tracking-widest text-slate-400">
            {["Projects", "Experience", "Skills", "Contact"].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`}
                className="hover:text-aerospace-accent transition-colors hidden md:block clickable"
              >
                {item}
              </a>
            ))}
            
            <AnimatePresence mode="wait">
              {user ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center gap-4"
                >
                  <img src={user.photoURL || ""} alt="" className="w-8 h-8 rounded-full border border-white/20" />
                  <button onClick={handleLogout} className="p-2 hover:text-white transition-colors clickable">
                    <LogOut className="w-4 h-4" />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  <button 
                    onClick={handleLogin}
                    disabled={isLoggingIn}
                    className="px-4 py-1.5 rounded-full border border-aerospace-accent text-aerospace-accent hover:bg-aerospace-accent hover:text-aerospace-950 transition-all font-bold clickable"
                  >
                    {isLoggingIn ? "..." : "LOGIN"}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>

      {/* --- Hero Section --- */}
      <section className="relative h-screen flex flex-col justify-center items-center px-6 overflow-hidden">
        <motion.div 
          style={{ y: yParallax, opacity: opacityFade }}
          className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none"
        >
          <div className="relative w-full max-w-4xl opacity-10">
            <Plane className="w-full h-auto text-aerospace-accent" />
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] border border-dashed border-aerospace-accent rounded-full"
            />
          </div>
        </motion.div>

        <div className="z-10 max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-8 relative inline-block group"
          >
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-aerospace-accent/30 p-1 bg-aerospace-accent/10 overflow-hidden relative z-10">
              <img 
                src="https://media.licdn.com/dms/image/v2/D4E03AQGg8-J9p_p46Q/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1714152436214?e=1743638400&v=beta&t=7Q6oUKv-9M_Lw1_iW9T9_yW_8Q6-_m_Hj-3o5_m_Hj-3" 
                alt="Wisdom Marufu" 
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute inset-[-10px] border border-dashed border-aerospace-accent/40 rounded-full"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block px-4 py-1 rounded-full bg-aerospace-accent/10 border border-aerospace-accent/20 text-aerospace-accent font-mono text-[10px] tracking-[0.2em] mb-6 uppercase">
              Aerospace Engineering with Industry (BEng)
            </span>
            <h1 className="text-5xl md:text-8xl font-display font-black text-white tracking-tighter mb-6 uppercase leading-[0.9]">
              Wisdom <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-aerospace-accent to-indigo-400 text-glow">
                Marufu
              </span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-light"
          >
            Aerospace Engineering student who learns by building. 
            Strongest where mechanical design, electronics, and analysis meet.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-wrap justify-center gap-4"
          >
            <button className="px-8 py-3 bg-aerospace-accent text-aerospace-950 font-bold rounded-lg shadow-[0_0_20px_rgba(56,189,248,0.4)] hover:scale-105 transition-transform clickable">
              Project Briefings
            </button>
            <a href="#contact" className="px-8 py-3 bg-white/5 border border-white/10 text-white font-bold rounded-lg backdrop-blur hover:bg-white/10 transition-colors clickable">
              Contact Command
            </a>
          </motion.div>
        </div>

        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50"
        >
          <span className="text-[10px] font-mono uppercase tracking-widest">Scroll Down</span>
          <div className="w-0.5 h-10 bg-gradient-to-b from-aerospace-accent to-transparent" />
        </motion.div>
      </section>

      {/* --- About / Profile --- */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <SectionHeading icon={User} subtitle="COMMANDER_PROFILE_LOADED">
          Professional Profile
        </SectionHeading>
        
        <div className="grid md:grid-cols-5 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="md:col-span-2 relative aspect-square rounded-3xl overflow-hidden glass p-1 group"
          >
            <img 
              src="https://media.licdn.com/dms/image/v2/D4E03AQGg8-J9p_p46Q/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1714152436214?e=1743638400&v=beta&t=7Q6oUKv-9M_Lw1_iW9T9_yW_8Q6-_m_Hj-3o5_m_Hj-3" 
              alt="Wisdom Marufu Portrait" 
              className="w-full h-full object-cover rounded-2xl transition-all duration-700"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-aerospace-950/80 to-transparent flex items-end p-6">
              <div className="w-full h-1 bg-aerospace-accent/20 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  whileInView={{ width: "100%" }}
                  transition={{ duration: 2 }}
                  className="h-full bg-aerospace-accent shadow-[0_0_10px_var(--color-aerospace-accent)]"
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="md:col-span-3 space-y-6"
          >
             <h3 className="text-2xl font-display font-bold text-white flex items-center gap-3">
              <Activity className="w-6 h-6 text-aerospace-accent" />
              Mission Scope
            </h3>
            <p className="text-slate-400 leading-relaxed text-lg">
              Growing toward <strong>mechatronics, control systems, and aerospace structures</strong>. 
              Aerospace Engineering with Industry (BEng) student who learns by building.
            </p>
            <p className="text-slate-300 leading-relaxed">
              I specialize in the intersection of mechanical design, electronics, and rigorous structural analysis. 
              From recording instrument readings during PA-28 sorties to architecting FSM firmware for robotics, 
              my approach is defined by validation and data-driven iteration.
            </p>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Placement Ready", icon: Navigation },
                { label: "BEng (Industry)", icon: Award },
                { label: "Bilingual", icon: User },
                { label: "Band Leader", icon: Activity },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-aerospace-accent/30 transition-colors">
                  <item.icon className="w-5 h-5 text-aerospace-accent" />
                  <span className="text-sm font-medium text-slate-200">{item.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* --- Projects Section --- */}
      <section id="projects" className="py-24 bg-aerospace-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <SectionHeading icon={Layers} subtitle="ACTIVE_ENGINEERING_ENTRIES">
            Mechanical & Systems Projects
          </SectionHeading>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ProjectCard 
              index={0}
              title="Autonomous Warehouse Robot"
              role="Payload & Electrical Systems Lead"
              result="100/100 Report"
              tags={["SolidWorks", "Arduino", "FEA", "Lead Screw"]}
              description={[
                "Dual ownership of 4-DOF SCARA arm and electrical subsystems.",
                "Achieved 0.34mm maximum deflection via FEA mesh-convergence study.",
                "Designed 78% efficient hierarchical power distribution (12V/6V/5V).",
                "Developed 6-state FSM firmware with safety watchdog timeouts.",
                "Received highest group peer-contribution score (5/5)."
              ]}
            />
            <ProjectCard 
              index={1}
              title="Flight-Test Performance Analysis"
              role="Flight Test Engineer"
              tags={["Piper PA-28", "Telemetry", "POH Benchmarking"]}
              description={[
                "Recorded cockpit instrument readings during a live PA-28 sortie.",
                "Independently analyzed descent performance: Mean glide ratio 1.893 nm/1000 ft.",
                "Benchmarked data against Pilot's Operating Handbook (POH).",
                "Quantified error sources and uncertainty in telemetry reduction."
              ]}
            />
            <ProjectCard 
              index={2}
              title="SOFIA Blade-Mite System"
              role="National Competition Winner"
              result="1st Place"
              tags={["Robotics", "LIDAR", "Renewables"]}
              description={[
                "Developed an innovative climbing-robot solution for wind turbine inspection.",
                "Projected 30% reduction in downtime and 25% diagnostic accuracy gain.",
                "Integrated LIDAR technology for hull-integrity mapping."
              ]}
            />
            <ProjectCard 
              index={3}
              title="Composite Aircraft Wing Design"
              role="Lead Analyst"
              tags={["Composites", "Aerodynamics", "FEA"]}
              description={[
                "Theoretical design focusing on composite material integration (CFRP).",
                "Analyzed thermal and mechanical properties for high-altitude stress states.",
                "Optimized weight-to-strength ratios for increased payload capacity."
              ]}
            />
          </div>
        </div>
      </section>

      {/* --- Intelligence Feed (Google Forms) --- */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="glass rounded-3xl p-8 md:p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-aerospace-accent/5 to-transparent pointer-events-none" />
          
          <div className="relative z-10">
            <SectionHeading icon={MessageSquare} subtitle="OPERATIONAL_FEEDBACK_LOOPS">
              Intelligence Feed
            </SectionHeading>

            <AnimatePresence mode="wait">
              {!user ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center text-center py-12"
                >
                  <Lock className="w-12 h-12 text-slate-600 mb-6" />
                  <h3 className="text-xl font-display font-bold text-white mb-4">Classified Intelligence Access</h3>
                  <p className="text-slate-400 mb-8 max-w-md mx-auto">
                    Sign in with Google to synchronize your project feedback forms and intelligence gathering tools.
                  </p>
                  <GoogleSignInButton onClick={handleLogin} loading={isLoggingIn} />
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="flex justify-between items-center mb-8">
                    <p className="text-slate-400">
                      Synchronized with <span className="text-aerospace-accent">{user.email}</span>
                    </p>
                    <button 
                      onClick={() => accessToken && loadForms(accessToken)}
                      disabled={isLoadingForms}
                      className="text-xs font-mono text-aerospace-accent flex items-center gap-2 hover:underline clickable"
                    >
                      {isLoadingForms ? <Loader2 className="w-3 h-3 animate-spin" /> : <Activity className="w-3 h-3" />}
                      REFRESH_FEED
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {forms.length > 0 ? (
                      forms.map((form, i) => (
                        <motion.a
                          key={form.formId}
                          href={form.responderUri}
                          target="_blank"
                          rel="noreferrer"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-aerospace-accent/30 hover:bg-white/10 transition-all group clickable"
                        >
                          <FileText className="w-5 h-5 text-aerospace-accent mb-3" />
                          <h4 className="text-sm font-display font-bold text-white mb-1 group-hover:text-aerospace-accent truncate">
                            {form.info.title}
                          </h4>
                          <span className="text-[10px] font-mono text-slate-500 uppercase flex items-center gap-1">
                            Live Feed <ExternalLink className="w-2 h-2" />
                          </span>
                        </motion.a>
                      ))
                    ) : (
                      <div className="col-span-full py-12 text-center border border-dashed border-white/10 rounded-2xl">
                        {isLoadingForms ? (
                          <Loader2 className="w-8 h-8 text-slate-700 animate-spin mx-auto mb-4" />
                        ) : (
                          <Activity className="w-8 h-8 text-slate-700 mx-auto mb-4" />
                        )}
                        <p className="text-slate-500 font-mono text-xs uppercase">
                          {isLoadingForms ? "Fetching_Google_Forms..." : "No_Forms_Found_In_Drive"}
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* --- Skills Section --- */}
      <section id="skills" className="py-24 max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16">
          <div>
            <SectionHeading icon={Cpu} subtitle="CORE_ENGINEERING_TOOLS">
              Technical Stack
            </SectionHeading>
            <div className="grid gap-4">
              <SkillBadge name="SolidWorks 2025 / Simulation (FEA)" level={5} />
              <SkillBadge name="MATLAB / Simulink" level={4} />
              <SkillBadge name="Arduino & C++ Firmware" level={4} />
              <SkillBadge name="KiCad PCB Design" level={4} />
              <SkillBadge name="TinkerCAD Simulation" level={5} />
              <SkillBadge name="FDM 3D Printing (Parametric)" level={5} />
            </div>
          </div>

          <div>
            <SectionHeading icon={Code} subtitle="OPERATIONAL_LEADERSHIP">
              Experience & Operations
            </SectionHeading>
            <div className="space-y-6">
              {[
                {
                  company: "Stonage Group",
                  role: "Kitchen Team Member",
                  period: "2022 - 2024",
                  impact: "Reduced meal prep time by 15% through station layout optimization."
                },
                {
                  company: "Leon Leeds",
                  role: "Kitchen Team Member",
                  period: "2021 - 2022",
                  impact: "Implemented FIFO inventory systems reducing monthly waste by 15%."
                },
                {
                  company: "Voice of Revival Ministries",
                  role: "Band Leader",
                  period: "2015 - 2020",
                  impact: "Managed 10-member band. Grew online audience by 40%."
                }
              ].map((job, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-4 group"
                >
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 rounded-full bg-aerospace-accent group-hover:scale-150 transition-transform" />
                    <div className="w-px flex-grow bg-white/10 mt-2" />
                  </div>
                  <div className="pb-8">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-display font-bold text-lg text-white">{job.company}</h4>
                      <span className="text-xs font-mono text-slate-500">{job.period}</span>
                    </div>
                    <p className="text-aerospace-accent text-sm font-medium mb-3">{job.role}</p>
                    <p className="text-slate-400 text-sm leading-relaxed max-w-md">
                      {job.impact}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --- Footer / Contact --- */}
      <footer id="contact" className="py-24 border-t border-white/5 relative overflow-hidden">
        <div className="absolute bottom-0 right-0 p-8 opacity-5">
           <Wind className="w-64 h-64 text-aerospace-accent" />
        </div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="text-left"
            >
              <h2 className="text-4xl md:text-6xl font-display font-black text-white mb-6 uppercase tracking-tighter">
                Ready for <br />
                <span className="text-aerospace-accent">Takeoff?</span>
              </h2>
              <p className="text-slate-400 max-w-xl text-lg mb-10">
                Open to internship opportunities, pilot training discussions, or engineering collaborations.
              </p>
              
              <div className="flex flex-wrap gap-6 mb-12">
                <a 
                  href="https://www.linkedin.com/in/wisdom-marufu-31657725a/" 
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 px-6 py-3 glass rounded-xl hover:bg-aerospace-accent hover:text-aerospace-950 transition-all font-bold group clickable"
                >
                  <Linkedin className="w-5 h-5 transition-colors" />
                  LinkedIn
                </a>
                <a 
                  href="mailto:wisdommaru@gmail.com"
                  className="flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all font-bold group clickable"
                >
                  <Mail className="w-5 h-5" />
                  Email
                </a>
              </div>

              <div className="p-6 rounded-2xl bg-aerospace-accent/5 border border-aerospace-accent/10">
                <p className="text-xs font-mono text-aerospace-accent uppercase tracking-widest mb-2 font-bold">Secure Command Center</p>
                <p className="text-slate-400 text-sm">
                  Powered by Firebase Cloud Firestore. All communications are logged and secured within the mission database.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass p-8 rounded-3xl"
            >
              <form onSubmit={handleSubmitContact} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500 ml-1">Callsign / Name</label>
                  <input 
                    type="text" 
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-aerospace-accent focus:ring-1 focus:ring-aerospace-accent outline-none transition-all"
                    placeholder="Enter your name..."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500 ml-1">Frequency / Email</label>
                  <input 
                    type="email" 
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-aerospace-accent focus:ring-1 focus:ring-aerospace-accent outline-none transition-all"
                    placeholder="Enter your email..."
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-500 ml-1">Mission Details / Message</label>
                  <textarea 
                    required
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-aerospace-accent focus:ring-1 focus:ring-aerospace-accent outline-none transition-all"
                    placeholder="Brief your message..."
                  />
                </div>

                <button 
                  type="submit"
                  disabled={isSubmitting || submitSuccess}
                  className={`w-full py-4 rounded-xl flex items-center justify-center gap-3 font-bold transition-all clickable ${
                    submitSuccess 
                      ? 'bg-green-500/20 border border-green-500/50 text-green-400' 
                      : 'bg-aerospace-accent text-aerospace-950 hover:shadow-[0_0_20px_rgba(56,189,248,0.4)] hover:scale-[1.02]'
                  }`}
                >
                  {isSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : submitSuccess ? (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      MISSION_LOGGED
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      TRANSMIT_DATA
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center pt-12 border-t border-white/5 mt-24 gap-6">
            <div className="flex items-center gap-2 text-slate-500 font-mono text-[10px] tracking-widest">
              <Activity className="w-3 h-3 text-aerospace-accent" />
              SYSTEM_STATUS: ALL SYSTEMS NOMINAL
            </div>
            
            <div className="text-slate-500 text-[10px] font-mono uppercase tracking-[0.3em]">
              © 2026 WISDOM MARUFU // AF-2591
            </div>

            <div className="flex gap-4">
               <Phone className="w-4 h-4 text-slate-500 hover:text-aerospace-accent transition-colors clickable" />
               <Navigation className="w-4 h-4 text-slate-500 hover:text-aerospace-accent transition-colors clickable" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
