import { useState } from 'react'
import BiomeArt from '../three/BiomeArt'
import { biomeForDestination } from '../three/biomes'
import { photoFor } from '../images'

/**
 * Renders a real Wikimedia Commons photograph for a destination/temple/trip card,
 * falling back cleanly to the matching vector `BiomeArt` if missing or offline.
 */
export default function DestinationPhoto({
  name = '',
  id = '',
  state = '',
  tags = [],
  alt,
  className = '',
  style = {},
}) {
  const [failed, setFailed] = useState(false)
  const src = (id ? photoFor(id, '') : null) || photoFor(name, state)
  const biome = biomeForDestination({ state, tags }, [])

  if (!src || failed) {
    return (
      <BiomeArt
        biome={biome}
        className={className}
        style={{ position: 'absolute', inset: 0, ...style }}
      />
    )
  }

  return (
    <img
      src={src}
      alt={alt || name || 'Destination photograph'}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition: 'center',
        display: 'block',
        ...style,
      }}
    />
  )
}
