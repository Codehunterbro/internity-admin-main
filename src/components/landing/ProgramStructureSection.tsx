
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

const ProgramStructureSection = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const rocketRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // Register GSAP plugins
    gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
    gsap.defaults({ ease: "none" });

    // Create stars dynamically
    const starsContainer = document.querySelector('.stars');
    if (starsContainer) {
      const starsCount = 200;
      
      for (let i = 0; i < starsCount; i++) {
        const star = document.createElement('div');
        star.classList.add('star');
        
        // Random size between 1px and 3px
        const size = Math.random() * 2 + 1;
        star.style.width = size + 'px';
        star.style.height = size + 'px';
        
        // Random position
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        
        // Random animation delay
        star.style.animationDelay = Math.random() * 4 + 's';
        
        starsContainer.appendChild(star);
      }
    }

    // Create comets
    const sectionEl = document.querySelector('.timeline-section');
    if (sectionEl) {
      // Create comets
      const comet1 = document.createElement('div');
      comet1.classList.add('comet');
      comet1.style.top = '20%';
      comet1.style.animationDelay = '0s';
      
      const comet2 = document.createElement('div');
      comet2.classList.add('comet');
      comet2.style.top = '50%';
      comet2.style.animationDelay = '8s';
      
      const comet3 = document.createElement('div');
      comet3.classList.add('comet');
      comet3.style.top = '70%';
      comet3.style.animationDelay = '16s';
      
      sectionEl.appendChild(comet1);
      sectionEl.appendChild(comet2);
      sectionEl.appendChild(comet3);
    }

    // Set rocket initial position
    if (rocketRef.current) {
      gsap.set(rocketRef.current, { x: 70 - 75, y: 100 - 75, autoAlpha: 1 });
    }

    // Animation for milestone circles, text, and month labels
    const pulses = gsap.timeline({
      defaults: {
        duration: 0.05,
        autoAlpha: 1,
        scale: 2.0,
        transformOrigin: 'center',
        ease: "elastic(1.5, 1)"
      }
    })
    .to(".ball01, .text01, .m-text1, .month1", {}, 0.08)
    .to(".ball02, .text02, .m-text2, .month2", {}, 0.16)
    .to(".ball03, .text03, .m-text3, .month3", {}, 0.24)
    .to(".ball04, .text04, .m-text4, .month4", {}, 0.32)
    .to(".ball05, .text05, .m-text5, .month5", {}, 0.40)
    .to(".ball06, .text06, .m-text6, .month6", {}, 0.48)
    .to(".ball07, .text07, .m-text7, .month7", {}, 0.56)
    .to(".ball08, .text08, .m-text8, .month8", {}, 0.64)
    .to(".ball09, .text09, .m-text9, .month9", {}, 0.72)
    .to(".ball10, .text10, .m-text10, .month10", {}, 0.80)
    .to(".ball11, .text11, .m-text11, .month11", {}, 0.88)
    .to(".ball12, .text12, .m-text12, .month12", {}, 0.96);

    // Main timeline with scroll trigger
    const main = gsap.timeline({
      defaults: { duration: 1 },
      scrollTrigger: {
        trigger: svgRef.current,
        scrub: 1.5,
        start: "top 80%",
        end: "bottom 20%",
        markers: false,
        onUpdate: function(self) {
          const progress = self.progress;
          gsap.set(".theLine", { strokeDashoffset: 3500 * (1 - progress) });
          
          // Adjust background color based on scroll progress
          const timelineSection = document.querySelector('.timeline-section') as HTMLElement;
          if (timelineSection) {
            if (progress >= 0.95) {
              timelineSection.style.backgroundColor = "#004080";
            } else if (progress >= 0.7) {
              timelineSection.style.backgroundColor = "#002050";
            } else if (progress >= 0.4) {
              timelineSection.style.backgroundColor = "#001030";
            } else {
              timelineSection.style.backgroundColor = "#000010";
            }
          }
        }
      }
    });

    // Rocket movement timeline
    const rocketTL = gsap.timeline();
    gsap.to(rocketRef.current, {
      filter: "drop-shadow(0 0 25px rgba(0, 174, 255, 1))",
      duration: 1,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });
    
    rocketTL.to(rocketRef.current, {
      motionPath: {
        path: ".theLine",
        align: ".theLine",
        alignOrigin: [0.5, 0.5],
        autoRotate: true
      },
      duration: 1,
      onUpdate: function() {
        if (rocketRef.current) {
          const containerRotation = rocketRef.current._gsap?.rotation || 0;
          const horizontalComponent = Math.sin(containerRotation * Math.PI / 180) * 90;
          const rocketImg = rocketRef.current.querySelector('.rocket') as HTMLElement;
          if (rocketImg) {
            gsap.set(rocketImg, { rotation: 180 + horizontalComponent });
          }
        }
      }
    });
    
    // Add animations to main timeline
    main.add(rocketTL, 0);
    main.add(pulses, 0);
    
    // Animate planets
    gsap.to(".planet-1", {
      rotation: 360,
      duration: 80,
      repeat: -1,
      ease: "linear"
    });
    
    gsap.to(".planet-2", {
      rotation: 360,
      duration: 120,
      repeat: -1,
      ease: "linear"
    });
    
    gsap.to(".planet-3", {
      rotation: 360,
      duration: 60,
      repeat: -1,
      ease: "linear"
    });
    
    gsap.to(".planet-4", {
      rotation: 360,
      duration: 100,
      repeat: -1,
      ease: "linear"
    });
    
    gsap.to(".planet-5", {
      rotation: 360,
      duration: 90,
      repeat: -1,
      ease: "linear"
    });

    // Cleanup function
    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
      gsap.killTweensOf("*");
    };
  }, []);

  return (
    <section className="timeline-section relative overflow-hidden" style={{ background: "#000010", minHeight: "150vh" }}>
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16 pt-16">
          <h6 className="text-sm font-semibold uppercase tracking-wider text-brand-purple mb-3 text-white">Program Structure</h6>
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-white">Our 12-Month Journey to Success</h2>
          <p className="text-muted-foreground text-lg text-white/70">
            Follow your journey from beginner to professional with our comprehensive 12-month program.
          </p>
        </div>
      </div>

      {/* Stars background */}
      <div className="stars fixed top-0 left-0 w-full h-full z-0 pointer-events-none"></div>
      
      {/* Planets */}
      <div className="planet planet-1 absolute w-20 h-20 rounded-full top-[15%] right-[10%] z-0" 
        style={{ background: "radial-gradient(circle at 30% 30%, #ff9966, #ff5e62)", boxShadow: "0 0 30px rgba(255, 94, 98, 0.6)" }}></div>
      
      <div className="planet planet-2 absolute w-28 h-28 rounded-full bottom-[15%] left-[5%] z-0" 
        style={{ background: "radial-gradient(circle at 40% 40%, #5433ff, #20bdff)", boxShadow: "0 0 40px rgba(32, 189, 255, 0.5)" }}></div>
      
      <div className="planet planet-3 absolute w-16 h-16 rounded-full top-[40%] left-[8%] z-0" 
        style={{ background: "radial-gradient(circle at 30% 30%, #a17fe0, #5d26c1)", boxShadow: "0 0 25px rgba(161, 127, 224, 0.6)" }}></div>
      
      <div className="planet planet-4 absolute w-24 h-24 rounded-full top-[60%] right-[8%] z-0" 
        style={{ background: "radial-gradient(circle at 70% 30%, #76b852, #8DC26F)", boxShadow: "0 0 35px rgba(118, 184, 82, 0.5)" }}></div>
      
      <div className="planet planet-5 absolute w-20 h-20 rounded-full top-[80%] right-[15%] z-0 before:content-[''] before:absolute before:h-2.5 before:bg-[rgba(255,204,51,0.3)] before:left-[-20px] before:right-[-20px] before:rounded-full before:top-[30px] before:rotate-[-15deg] after:content-[''] after:absolute after:h-1 after:bg-[rgba(255,204,51,0.2)] after:left-[-20px] after:right-[-20px] after:rounded-full after:top-[35px] after:rotate-[-15deg]" 
        style={{ background: "radial-gradient(circle at 40% 40%, #ffb347, #ffcc33)", boxShadow: "0 0 30px rgba(255, 179, 71, 0.6)" }}></div>

      <svg id="svg-stage" ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1900" className="max-w-full md:max-w-3xl mx-auto block px-5 box-border relative z-10 mt-40">
        {/* Horizontal lines */}
        <path className="line01 line" d="M 10 200 800 200" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1px"></path>
        <path className="line02 line" d="M 10 370 800 370" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1px"></path>
        <path className="line03 line" d="M 10 540 800 540" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1px"></path>
        <path className="line04 line" d="M 10 710 800 710" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1px"></path>
        <path className="line05 line" d="M 10 880 800 880" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1px"></path>
        <path className="line06 line" d="M 10 1050 800 1050" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1px"></path>
        <path className="line07 line" d="M 10 1220 800 1220" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1px"></path>
        <path className="line08 line" d="M 10 1390 800 1390" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1px"></path>
        <path className="line09 line" d="M 10 1560 800 1560" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1px"></path>
        <path className="line10 line" d="M 10 1680 800 1680" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1px"></path>
        <path className="line11 line" d="M 10 1800 800 1800" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1px"></path>
        <path className="line12 line" d="M 10 1900 800 1900" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1px"></path>
        
        {/* Vertical connectors */}
        <line className="connector" x1="120" y1="200" x2="120" y2="370" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="2px" strokeDasharray="3, 3"></line>
        <line className="connector" x1="150" y1="370" x2="150" y2="540" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="2px" strokeDasharray="3, 3"></line>
        <line className="connector" x1="180" y1="540" x2="180" y2="710" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="2px" strokeDasharray="3, 3"></line>
        <line className="connector" x1="170" y1="710" x2="170" y2="880" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="2px" strokeDasharray="3, 3"></line>
        <line className="connector" x1="220" y1="880" x2="220" y2="1050" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="2px" strokeDasharray="3, 3"></line>
        <line className="connector" x1="200" y1="1050" x2="200" y2="1220" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="2px" strokeDasharray="3, 3"></line>
        <line className="connector" x1="180" y1="1220" x2="180" y2="1390" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="2px" strokeDasharray="3, 3"></line>
        <line className="connector" x1="150" y1="1390" x2="150" y2="1560" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="2px" strokeDasharray="3, 3"></line>
        <line className="connector" x1="160" y1="1560" x2="160" y2="1680" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="2px" strokeDasharray="3, 3"></line>
        <line className="connector" x1="210" y1="1680" x2="210" y2="1800" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="2px" strokeDasharray="3, 3"></line>
        <line className="connector" x1="180" y1="1800" x2="180" y2="1900" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="2px" strokeDasharray="3, 3"></line>
        
        {/* Month labels and descriptions */}
        <text className="month-label month1" x="20" y="190" fill="#00BFFF" fontSize="14px" fontWeight="bold" visibility="hidden" style={{ filter: "drop-shadow(0 0 4px rgba(0, 174, 255, 0.8))" }}>MONTH 1</text>
        <text className="text01" x="50" y="215" fill="white" fontSize="12px" visibility="hidden" style={{ textShadow: "0 0 5px rgba(0, 174, 255, 0.8)" }}>Begin</text>
        <text className="month-label month2" x="20" y="360" fill="#00BFFF" fontSize="14px" fontWeight="bold" visibility="hidden" style={{ filter: "drop-shadow(0 0 4px rgba(0, 174, 255, 0.8))" }}>MONTH 2</text>
        <text className="text02" x="50" y="385" fill="white" fontSize="12px" visibility="hidden" style={{ textShadow: "0 0 5px rgba(0, 174, 255, 0.8)" }}>Growth</text>
        <text className="month-label month3" x="20" y="530" fill="#00BFFF" fontSize="14px" fontWeight="bold" visibility="hidden" style={{ filter: "drop-shadow(0 0 4px rgba(0, 174, 255, 0.8))" }}>MONTH 3</text>
        <text className="text03" x="50" y="555" fill="white" fontSize="12px" visibility="hidden" style={{ textShadow: "0 0 5px rgba(0, 174, 255, 0.8)" }}>Practice</text>
        <text className="month-label month4" x="20" y="700" fill="#00BFFF" fontSize="14px" fontWeight="bold" visibility="hidden" style={{ filter: "drop-shadow(0 0 4px rgba(0, 174, 255, 0.8))" }}>MONTH 4</text>
        <text className="text04" x="50" y="725" fill="white" fontSize="12px" visibility="hidden" style={{ textShadow: "0 0 5px rgba(0, 174, 255, 0.8)" }}>Develop</text>
        <text className="month-label month5" x="20" y="870" fill="#00BFFF" fontSize="14px" fontWeight="bold" visibility="hidden" style={{ filter: "drop-shadow(0 0 4px rgba(0, 174, 255, 0.8))" }}>MONTH 5</text>
        <text className="text05" x="50" y="895" fill="white" fontSize="12px" visibility="hidden" style={{ textShadow: "0 0 5px rgba(0, 174, 255, 0.8)" }}>Advance</text>
        <text className="month-label month6" x="20" y="1040" fill="#00BFFF" fontSize="14px" fontWeight="bold" visibility="hidden" style={{ filter: "drop-shadow(0 0 4px rgba(0, 174, 255, 0.8))" }}>MONTH 6</text>
        <text className="text06" x="50" y="1065" fill="white" fontSize="12px" visibility="hidden" style={{ textShadow: "0 0 5px rgba(0, 174, 255, 0.8)" }}>Build</text>
        <text className="month-label month7" x="20" y="1210" fill="#00BFFF" fontSize="14px" fontWeight="bold" visibility="hidden" style={{ filter: "drop-shadow(0 0 4px rgba(0, 174, 255, 0.8))" }}>MONTH 7</text>
        <text className="text07" x="50" y="1235" fill="white" fontSize="12px" visibility="hidden" style={{ textShadow: "0 0 5px rgba(0, 174, 255, 0.8)" }}>Implement</text>
        <text className="month-label month8" x="20" y="1380" fill="#00BFFF" fontSize="14px" fontWeight="bold" visibility="hidden" style={{ filter: "drop-shadow(0 0 4px rgba(0, 174, 255, 0.8))" }}>MONTH 8</text>
        <text className="text08" x="50" y="1405" fill="white" fontSize="12px" visibility="hidden" style={{ textShadow: "0 0 5px rgba(0, 174, 255, 0.8)" }}>Complete</text>
        <text className="month-label month9" x="20" y="1550" fill="#00BFFF" fontSize="14px" fontWeight="bold" visibility="hidden" style={{ filter: "drop-shadow(0 0 4px rgba(0, 174, 255, 0.8))" }}>MONTH 9</text>
        <text className="text09" x="50" y="1575" fill="white" fontSize="12px" visibility="hidden" style={{ textShadow: "0 0 5px rgba(0, 174, 255, 0.8)" }}>Specialize</text>
        <text className="month-label month10" x="20" y="1670" fill="#00BFFF" fontSize="14px" fontWeight="bold" visibility="hidden" style={{ filter: "drop-shadow(0 0 4px rgba(0, 174, 255, 0.8))" }}>MONTH 10</text>
        <text className="text10" x="50" y="1695" fill="white" fontSize="12px" visibility="hidden" style={{ textShadow: "0 0 5px rgba(0, 174, 255, 0.8)" }}>Showcase</text>
        <text className="month-label month11" x="20" y="1790" fill="#00BFFF" fontSize="14px" fontWeight="bold" visibility="hidden" style={{ filter: "drop-shadow(0 0 4px rgba(0, 174, 255, 0.8))" }}>MONTH 11</text>
        <text className="text11" x="50" y="1815" fill="white" fontSize="12px" visibility="hidden" style={{ textShadow: "0 0 5px rgba(0, 174, 255, 0.8)" }}>Apply</text>
        <text className="month-label month12" x="20" y="1890" fill="#00BFFF" fontSize="14px" fontWeight="bold" visibility="hidden" style={{ filter: "drop-shadow(0 0 4px rgba(0, 174, 255, 0.8))" }}>MONTH 12</text>
        <text className="text12" x="50" y="1915" fill="white" fontSize="12px" visibility="hidden" style={{ textShadow: "0 0 5px rgba(0, 174, 255, 0.8)" }}>Achieve</text>
        
        {/* Milestone descriptions */}
        <text className="milestone-text m-text1" x="400" y="190" fill="white" fontSize="16px" visibility="hidden" style={{ filter: "drop-shadow(0 0 5px rgba(0, 174, 255, 0.8))" }}>First course begins</text>
        <text className="milestone-text m-text2" x="400" y="360" fill="white" fontSize="16px" visibility="hidden" style={{ filter: "drop-shadow(0 0 5px rgba(0, 174, 255, 0.8))" }}>Completed 1 Certification with 2 major 8 minor Projects</text>
        <text className="milestone-text m-text3" x="400" y="530" fill="white" fontSize="16px" visibility="hidden" style={{ filter: "drop-shadow(0 0 5px rgba(0, 174, 255, 0.8))" }}>First internship</text>
        <text className="milestone-text m-text4" x="400" y="700" fill="white" fontSize="16px" visibility="hidden" style={{ filter: "drop-shadow(0 0 5px rgba(0, 174, 255, 0.8))" }}>First internship continues</text>
        <text className="milestone-text m-text5" x="400" y="870" fill="white" fontSize="16px" visibility="hidden" style={{ filter: "drop-shadow(0 0 5px rgba(0, 174, 255, 0.8))" }}>Second course begins</text>
        <text className="milestone-text m-text6" x="400" y="1040" fill="white" fontSize="16px" visibility="hidden" style={{ filter: "drop-shadow(0 0 5px rgba(0, 174, 255, 0.8))" }}>Completed 2 Certifications with 4 major 16 minor Projects</text>
        <text className="milestone-text m-text7" x="400" y="1210" fill="white" fontSize="16px" visibility="hidden" style={{ filter: "drop-shadow(0 0 5px rgba(0, 174, 255, 0.8))" }}>Second Internship (month 1)</text>
        <text className="milestone-text m-text8" x="400" y="1380" fill="white" fontSize="16px" visibility="hidden" style={{ filter: "drop-shadow(0 0 5px rgba(0, 174, 255, 0.8))" }}>Second Internship Completed</text>
        <text className="milestone-text m-text9" x="400" y="1550" fill="white" fontSize="16px" visibility="hidden" style={{ filter: "drop-shadow(0 0 5px rgba(0, 174, 255, 0.8))" }}>Third course begins</text>
        <text className="milestone-text m-text10" x="400" y="1670" fill="white" fontSize="16px" visibility="hidden" style={{ filter: "drop-shadow(0 0 5px rgba(0, 174, 255, 0.8))" }}>Completed 3 Certifications with 6 major 24 minor Projects</text>
        <text className="milestone-text m-text11" x="400" y="1790" fill="white" fontSize="16px" visibility="hidden" style={{ filter: "drop-shadow(0 0 5px rgba(0, 174, 255, 0.8))" }}>Third final internship (month 1)</text>
        <text className="milestone-text m-text12" x="400" y="1890" fill="white" fontSize="16px" visibility="hidden" style={{ filter: "drop-shadow(0 0 5px rgba(0, 174, 255, 0.8))" }}>Program completion with 3 certifications and 3 internships and 30 Projects</text>
        
        {/* The curved path */}
        <path className="theLine" 
            d="M 70,100
               C 140 200 100 300 120 370
               C 140 440 160 490 180 540
               C 190 600 160 650 170 710
               C 180 780 200 820 220 880
               C 230 950 210 990 200 1050
               C 190 1120 170 1160 180 1220
               C 190 1290 160 1330 150 1390
               C 140 1460 150 1510 160 1560
               C 170 1620 200 1650 210 1680
               C 220 1740 200 1770 180 1800
               C 190 1850 250 1880 300 1900"
            fill="none" 
            stroke="rgba(0, 195, 255, 0.8)" 
            strokeWidth="4px" 
            strokeDasharray="3500"
            strokeDashoffset="3500"
            strokeLinecap="round"
            style={{ filter: "drop-shadow(0 0 8px rgba(0, 174, 255, 0.8))" }}></path>
        
        {/* Milestone circles */}
        <circle className="ball ball01" r="15" cx="120" cy="200" fill="white" visibility="hidden" style={{ filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))" }}></circle>
        <circle className="ball ball02" r="15" cx="150" cy="370" fill="white" visibility="hidden" style={{ filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))" }}></circle>
        <circle className="ball ball03" r="15" cx="180" cy="540" fill="white" visibility="hidden" style={{ filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))" }}></circle>
        <circle className="ball ball04" r="15" cx="170" cy="710" fill="white" visibility="hidden" style={{ filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))" }}></circle>
        <circle className="ball ball05" r="15" cx="220" cy="880" fill="white" visibility="hidden" style={{ filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))" }}></circle>
        <circle className="ball ball06" r="15" cx="200" cy="1050" fill="white" visibility="hidden" style={{ filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))" }}></circle>
        <circle className="ball ball07" r="15" cx="180" cy="1220" fill="white" visibility="hidden" style={{ filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))" }}></circle>
        <circle className="ball ball08" r="15" cx="150" cy="1390" fill="white" visibility="hidden" style={{ filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))" }}></circle>
        <circle className="ball ball09" r="15" cx="160" cy="1560" fill="white" visibility="hidden" style={{ filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))" }}></circle>
        <circle className="ball ball10" r="15" cx="210" cy="1680" fill="white" visibility="hidden" style={{ filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))" }}></circle>
        <circle className="ball ball11" r="15" cx="180" cy="1800" fill="white" visibility="hidden" style={{ filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))" }}></circle>
        <circle className="ball ball12" r="15" cx="300" cy="1900" fill="white" visibility="hidden" style={{ filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))" }}></circle>
      </svg>

      <div className="rocket-container absolute w-[150px] h-[150px] z-10" ref={rocketRef} style={{ filter: "drop-shadow(0 0 25px rgba(0, 174, 255, 0.8))" }}>
        <img className="rocket w-full h-full object-contain origin-center" src="https://i.imgur.com/eJaVZKH.gif" alt="rocket" />
      </div>
    </section>
  );
};

export default ProgramStructureSection;
