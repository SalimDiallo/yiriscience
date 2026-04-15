import Image from 'next/image';
import Link from 'next/link';

export default function Navigation() {
  return (
    <nav className="border-b border-zinc-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between h-24 items-center">
          {/* Logo Section */}
          <div className="flex-shrink-0">
            <Link href="/" className="group flex items-center space-x-2">
              <Image
                src="/images/logo.png"
                alt="Logo Yiri Science"
                width={110}
                height={44} 
                className="object-contain"
                style={{ maxHeight: 44 }}
              />
        
             </Link>
      
          </div>

          {/* Navigation Links */}
          <div className="hidden md:block">
            <div className="flex items-center space-x-12">
              <Link 
                href="/math" 
                className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 hover:text-zinc-900 font-bold transition-all duration-300 relative group"
              >
                Mathématiques
                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-blue-600 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link 
                href="/physics" 
                className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 hover:text-zinc-900 font-bold transition-all duration-300 relative group"
              >
                Physique
                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-violet-600 transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link 
                href="/chemistry" 
                className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 hover:text-zinc-900 font-bold transition-all duration-300 relative group"
              >
                Chimie
                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-emerald-600 transition-all duration-300 group-hover:w-full"></span>
              </Link>
            </div>
          </div>

          {/* Version / Status Indicator (Optionnel, pour le look pro) */}
          <div className="hidden lg:block">
            <span className="text-[9px] font-mono text-zinc-300 uppercase tracking-widest border border-zinc-100 px-3 py-1 rounded-full">
              Platform v0.1.0
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}
