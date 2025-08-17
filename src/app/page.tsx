"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Head from "next/head";
import '../styles/global.css';

type SocialLink = {
  name: string;
  url: string;
  icon: React.ReactElement;
  color: string;
};

export default function Home() {
  const links: SocialLink[] = [
    {
      name: "GitHub",
      url: "https://github.com/sanjib2006",
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
        </svg>
      ),
      color: "from-gray-700 to-gray-900",
    },
    {
      name: "LinkedIn",
      url: "https://linkedin.com/in/sanjib-behera06",
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      ),
      color: "from-blue-600 to-blue-800",
    },
    {
      name: "Twitter",
      url: "https://twitter.com/sanjib2006",
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
        </svg>
      ),
      color: "from-sky-500 to-sky-700",
    },
  ];

  const [selectedLink, setSelectedLink] = useState<SocialLink>(links[0]);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // Pick one randomly on page load
    const randomIndex = Math.floor(Math.random() * links.length);
    setSelectedLink(links[randomIndex]);
  }, []);

  const handleLinkChange = () => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    const currentIndex = links.findIndex(link => link.name === selectedLink.name);
    const nextIndex = (currentIndex + 1) % links.length;
    
    setTimeout(() => {
      setSelectedLink(links[nextIndex]);
      setIsAnimating(false);
    }, 500);
  };

  return (
    <>
      <Head>
        <title>Webfinity: The Infinite Web</title>
        <meta name="description" content="Connect with me on my social platforms" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50 p-4">
        <div className="max-w-2xl w-full text-center">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, type: "spring" }}
            className="text-4xl md:text-6xl font-extrabold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600"
          >
            Webfinity
          </motion.h1>
          <motion.h2
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl md:text-2xl font-medium text-gray-600 mb-2"
          >
            The Infinite Web
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="text-lg md:text-xl text-gray-700 mb-8 max-w-md mx-auto"
          >
            Connect with me across the digital universe
          </motion.p>

          <div className="mb-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedLink.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <motion.a
                  href={selectedLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`inline-flex items-center px-8 py-4 bg-gradient-to-r ${selectedLink.color} text-white font-semibold rounded-full shadow-lg hover:shadow-xl transition-all`}
                >
                  <span className="mr-3">{selectedLink.icon}</span>
                  Visit my {selectedLink.name}
                </motion.a>
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.button
            onClick={handleLinkChange}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={isAnimating}
            className="px-6 py-2 bg-white border border-gray-200 rounded-full shadow-sm text-gray-700 hover:bg-gray-50 transition-colors mb-8 flex items-center mx-auto"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Switch Profile
          </motion.button>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="text-gray-500 text-sm md:text-base"
          >
            <p>Or type anything after / in the URL to see the magic!</p>
            <p className="mt-2 text-xs opacity-70">
              Built with Next.js, TypeScript, Tailwind CSS & Framer Motion
            </p>
          </motion.div>
        </div>

        <footer className="absolute bottom-4 w-full text-center">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="text-gray-400 text-xs"
          >
            © {new Date().getFullYear()} Webfinity. All rights reserved.
          </motion.p>
        </footer>
      </div>
    </>
  );
}