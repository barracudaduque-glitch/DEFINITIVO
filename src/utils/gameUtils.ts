import { Position, Enemy, Bullet } from '../types/game';
import type { Weapon, WeaponDrop } from '../types/game';

let enemyIdCounter = 0;
let bulletIdCounter = 0;
let weaponDropIdCounter = 0;
let ammoDropIdCounter = 0;
let projectileIdCounter = 0;
let healthDropIdCounter = 0;
let damageIndicatorIdCounter = 0;
let impactEffectIdCounter = 0;

export const generateEnemyId = (): string => `enemy_${++enemyIdCounter}`;
export const generateBulletId = (): string => `bullet_${++bulletIdCounter}`;
export const generateWeaponDropId = (): string => `weaponDrop_${++weaponDropIdCounter}`;
export const generateAmmoDropId = (): string => `ammoDrop_${++ammoDropIdCounter}`;
export const generateProjectileId = (): string => `projectile_${++projectileIdCounter}`;
export const generateHealthDropId = (): string => `healthDrop_${++healthDropIdCounter}`;
export const generateDamageIndicatorId = (): string => `damageIndicator_${++damageIndicatorIdCounter}`;
export const generateImpactEffectId = (): string => `impactEffect_${++impactEffectIdCounter}`;

export const WEAPONS: { [key: string]: Weapon } = {
  pistol: {
    id: 'pistol',
    name: 'Pistola',
    damage: 35, // Increased from 25
    maxAmmo: 12,
    reloadTime: 800,
    fireRate: 250, // Faster fire rate
    range: 500, // Shorter range
    bulletSpeed: 12,
    color: '#fbbf24',
    icon: '🔫',
  },
  rifle: {
    id: 'rifle',
    name: 'Rifle de Asalto',
    damage: 45, // Increased from 40
    maxAmmo: 30,
    reloadTime: 1200,
    fireRate: 120, // Faster fire rate
    range: 700, // Reduced range
    bulletSpeed: 18,
    color: '#ef4444',
    icon: '⚡',
  },
  sniper: {
    id: 'sniper',
    name: 'Rifle de Francotirador',
    damage: 200, // Increased from 180
    maxAmmo: 6, // Reduced ammo
    reloadTime: 2000,
    fireRate: 800, // Slower fire rate
    range: 1200,
    bulletSpeed: 25,
    color: '#8b5cf6',
    icon: '🎯',
  },
  shotgun: {
    id: 'shotgun',
    name: 'Escopeta',
    damage: 60, // Reduced per pellet
    maxAmmo: 8,
    reloadTime: 1500,
    fireRate: 500, // Faster fire rate
    range: 300, // Shorter range
    bulletSpeed: 15,
    color: '#f97316',
    icon: '💥',
  },
  machinegun: {
    id: 'machinegun',
    name: 'Ametralladora',
    damage: 25, // Reduced from 30
    maxAmmo: 100,
    reloadTime: 3000,
    fireRate: 60, // Faster fire rate
    range: 600, // Reduced range
    bulletSpeed: 16,
    color: '#10b981',
    icon: '🔥',
  }
};

export const calculateDistance = (pos1: Position, pos2: Position): number => {
  const dx = pos2.x - pos1.x;
  const dy = pos2.y - pos1.y;
  return Math.sqrt(dx * dx + dy * dy);
};

export const checkCollision = (pos1: Position, size1: number, pos2: Position, size2: number): boolean => {
  const distance = calculateDistance(pos1, pos2);
  return distance < (size1 + size2) / 2;
};

export const moveTowards = (from: Position, to: Position, speed: number): Position => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  if (distance === 0) return from;
  
  return {
    x: from.x + (dx / distance) * speed,
    y: from.y + (dy / distance) * speed,
  };
};

export const isPositionInBounds = (position: Position, bounds: { width: number; height: number }): boolean => {
  return position.x >= 0 && position.x <= bounds.width && position.y >= 0 && position.y <= bounds.height;
};

export const clampPosition = (position: Position, bounds: { width: number; height: number }): Position => {
  return {
    x: Math.max(30, Math.min(bounds.width - 30, position.x)),
    y: Math.max(30, Math.min(bounds.height - 30, position.y)),
  };
};

export const getEnemyColor = (type: Enemy['type']): string => {
  switch (type) {
    case 'zombie': return '#000000';
    case 'runner': return '#d97706';
    case 'tank': return '#a78bfa';
    case 'boss': return '#dc2626';
    default: return '#64748b';
  }
};

export const getWaveEnemyCount = (wave: number): number => {
  // Progresión balanceada de enemigos
  const baseCount = 6; // Vuelto al original
  const waveMultiplier = Math.floor(wave * 1.5); // Reducido para balance
  const exponentialBonus = Math.floor(Math.pow(wave, 1.2)); // Reducido para balance
  
  return Math.min(baseCount + waveMultiplier + exponentialBonus, 35); // Reducido para balance
};

export const isBossWave = (wave: number): boolean => {
  // Boss waves balanceadas
  if (wave <= 5) return wave % 8 === 0; // Menos frecuente al inicio
  if (wave <= 15) return wave % 6 === 0; // Moderado en mid game
  return wave % 4 === 0; // Boss cada 4 oleadas en late game
};

export const getRandomEnemyType = (wave: number): Enemy['type'] => {
  const rand = Math.random();
  
  // Dificultad progresiva balanceada
  if (wave <= 2) {
    return rand < 0.85 ? 'zombie' : 'runner'; // Más zombies al inicio
  } else if (wave <= 4) {
    if (rand < 0.65) return 'zombie'; // Más zombies
    if (rand < 0.9) return 'runner'; // Menos runners
    return 'tank';
  } else if (wave <= 8) {
    if (rand < 0.4) return 'zombie'; // Más zombies
    if (rand < 0.75) return 'runner'; // Balance
    return 'tank';
  } else if (wave <= 15) {
    if (rand < 0.25) return 'zombie'; // Algunos zombies
    if (rand < 0.65) return 'runner'; // Balance
    return 'tank';
  } else {
    // Oleadas extremas: balanceadas
    if (rand < 0.15) return 'zombie'; // Algunos zombies
    if (rand < 0.45) return 'runner'; // Balance
    return 'tank';
  }
};

export const getEnemyHealthMultiplier = (wave: number): number => {
  // Salud de enemigos aumenta gradualmente
  const baseMultiplier = 1.0;
  const waveBonus = Math.floor(wave / 3) * 0.15; // +15% cada 3 oleadas
  const lateGameBonus = wave > 12 ? (wave - 12) * 0.08 : 0; // +8% por oleada después de 12
  
  return Math.min(baseMultiplier + waveBonus + lateGameBonus, 3.0); // Máximo 300% salud
};

export const getEnemySpeedMultiplier = (wave: number): number => {
  // Velocidad aumenta gradualmente
  const baseMultiplier = 1.0;
  const waveBonus = Math.floor(wave / 5) * 0.1; // +10% cada 5 oleadas
  const lateGameBonus = wave > 15 ? (wave - 15) * 0.05 : 0; // +5% por oleada después de 15
  
  return Math.min(baseMultiplier + waveBonus + lateGameBonus, 2.0); // Máximo 200% velocidad
};

export const getBossHealthMultiplier = (wave: number): number => {
  // Boss se vuelve más resistente gradualmente
  const baseMultiplier = 1.0;
  const bossWaveNumber = Math.floor(wave / 6); // Número de boss wave
  const healthBonus = bossWaveNumber * 0.4; // +40% por cada boss anterior
  
  return Math.min(baseMultiplier + healthBonus, 4.0); // Máximo 400% salud
};

export const getProjectileCountMultiplier = (wave: number): number => {
  // Boss dispara más proyectiles gradualmente
  if (wave <= 8) return 1.0; // Normal al inicio
  if (wave <= 16) return 1.5; // Moderado en mid game
  return 2.0; // Más proyectiles en late game
};

export const shouldDropWeapon = (enemyType: Enemy['type']): boolean => {
  const dropChances = {
    zombie: 0.05,  // 5%
    runner: 0.08,  // 8%
    tank: 0.15     // 15%
  };
  return Math.random() < dropChances[enemyType];
};

export const shouldDropAmmo = (enemyType: Enemy['type']): boolean => {
  const dropChances = {
    zombie: 0.85,  // 85% (aumentado)
    runner: 0.90,  // 90% (aumentado)
    tank: 0.95     // 95% (aumentado)
  };
  return Math.random() < dropChances[enemyType];
};

export const shouldDropHealth = (enemyType: Enemy['type']): boolean => {
  const dropChances = {
    zombie: 0.55,  // 55% (aumentado)
    runner: 0.65,  // 65% (aumentado)
    tank: 0.75     // 75% (aumentado)
  };
  return Math.random() < dropChances[enemyType];
};

export const getHealthAmount = (enemyType: Enemy['type']): number => {
  const healthAmounts = {
    zombie: Math.floor(Math.random() * 30) + 30,   // 30-59 HP (aumentado)
    runner: Math.floor(Math.random() * 35) + 40,   // 40-74 HP (aumentado)
    tank: Math.floor(Math.random() * 45) + 55      // 55-99 HP (aumentado)
  };
  return healthAmounts[enemyType];
};

export const getAmmoAmount = (enemyType: Enemy['type']): number => {
  const ammoAmounts = {
    zombie: Math.floor(Math.random() * 30) + 40,   // 40-69 balas (aumentado)
    runner: Math.floor(Math.random() * 40) + 50,   // 50-89 balas (aumentado)
    tank: Math.floor(Math.random() * 60) + 80      // 80-139 balas (aumentado)
  };
  return ammoAmounts[enemyType];
};

export const getRandomWeapon = (wave: number): Weapon => {
  const availableWeapons = ['pistol', 'rifle'];
  
  if (wave >= 3) availableWeapons.push('shotgun');
  if (wave >= 5) availableWeapons.push('sniper');
  if (wave >= 8) availableWeapons.push('machinegun');
  
  const randomWeaponId = availableWeapons[Math.floor(Math.random() * availableWeapons.length)];
  return WEAPONS[randomWeaponId];
};

export const getWeaponByNumber = (num: number): Weapon | null => {
  const weaponKeys = Object.keys(WEAPONS);
  const weaponKey = weaponKeys[num - 1];
  return weaponKey ? WEAPONS[weaponKey] : null;
};