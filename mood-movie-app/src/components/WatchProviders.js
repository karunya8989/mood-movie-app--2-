import React, { useEffect, useState } from "react";
import { TMDB_IMG_ORIGINAL } from "../tmdb";
import { fetchTmdbViaBackendOrDirect } from "../tmdbClient";

const IMG_URL = TMDB_IMG_ORIGINAL;

const WatchProviders = ({ movieId, movieTitle, compact = false }) => {
  const [providers, setProviders] = useState([]);
  const [watchLink, setWatchLink] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProviders = async () => {
      try {
        const data = await fetchTmdbViaBackendOrDirect(
          `/api/tmdb/movie/${movieId}/providers`,
          `/movie/${movieId}/watch/providers`
        );
        
        // India region flatrate streaming subscriptions
        const inData = data.results?.IN;
        setProviders(inData?.flatrate || []);
        setWatchLink(inData?.link || `https://www.google.com/search?q=${encodeURIComponent(`Watch ${movieTitle} movie online`)}`);
      } catch (error) {
        console.error("Error fetching providers", error);
        setWatchLink(`https://www.google.com/search?q=${encodeURIComponent(`Watch ${movieTitle} movie online`)}`);
      } finally {
        setLoading(false);
      }
    };

    if (movieId) {
      fetchProviders();
    }
  }, [movieId, movieTitle]);

  if (loading) {
    if (compact) return null;
    return <div style={{ color: '#9ca3af' }}>Finding where to stream... 🍿</div>;
  }

  // ✅ COMPACT MODE: Renders ONLY 24x24 clickable icons for sleek insertion inside MovieCard.
  if (compact) {
    if (providers.length === 0) return null;
    return (
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }} onClick={e => e.stopPropagation()}>
        <span style={{ fontSize: '0.8rem', color: '#9ca3af', fontWeight: '600' }}>Watch on: </span>
        <div style={{ display: 'flex', gap: '8px' }}>
          {providers.slice(0, 4).map((provider) => (
            <a 
              key={provider.provider_id} 
              href={watchLink} 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ display: 'inline-flex' }}
            >
              <img 
                src={`${IMG_URL}${provider.logo_path}`} 
                alt={`Watch on ${provider.provider_name}`}
                title={`Watch on ${provider.provider_name}`}
                style={{ 
                  width: '24px', height: '24px', borderRadius: '50%', 
                  border: '1px solid rgba(255,255,255,0.2)', 
                  boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
                  transition: 'transform 0.2s', cursor: 'pointer'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.2)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
              />
            </a>
          ))}
        </div>
      </div>
    );
  }

  // ✅ FULL MODE (For Movie Detail Page)
  return (
    <div style={{ marginTop: '20px', padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
      <h3 style={{ marginBottom: '15px', fontSize: '1.2rem', color: '#f8fafc', fontWeight: '800' }}>Where to Watch (India)</h3>
      
      {providers.length > 0 ? (
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          {providers.map((provider) => (
            <a 
              key={provider.provider_id} 
              href={watchLink}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: 'rgba(255,255,255,0.05)',
                padding: '10px 18px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.1)',
                transition: 'transform 0.2s, background 0.2s',
                cursor: 'pointer',
                textDecoration: 'none'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
              }}
            >
              <img 
                src={`${IMG_URL}${provider.logo_path}`} 
                alt={`${provider.provider_name}`}
                style={{ width: '32px', height: '32px', borderRadius: '8px' }}
              />
              <span style={{ fontSize: '1rem', fontWeight: '600', color: '#e2e8f0' }}>
                {provider.provider_name}
              </span>
            </a>
          ))}
        </div>
      ) : (
        <div>
          <p style={{ color: '#9ca3af', marginBottom: '15px', fontSize: '0.95rem' }}>
            No streaming providers found in India for this title.
          </p>
          <a 
            href={watchLink}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '12px',
              fontWeight: '700',
              textDecoration: 'none',
              boxShadow: '0 8px 20px rgba(59, 130, 246, 0.4)',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            🔍 Search Providers on Google
          </a>
        </div>
      )}
    </div>
  );
};

export default WatchProviders;
