import { useEffect, useCallback, useRef } from 'react';
import { GameState, Enemy } from '../types/game';
import type { WeaponDrop, HealthDrop, Projectile, DamageIndicator } from '../types/game';
import { 
  calculateDistance, 
  checkCollision, 
  moveTowards, 
  isPositionInBounds, 
  clampPosition,
  getWaveEnemyCount,
  getRandomEnemyType,
  shouldDropWeapon,
  shouldDropAmmo,
  shouldDropHealth,
  getAmmoAmount,
  getHealthAmount,
  getRandomWeapon,
  generateWeaponDropId,
  generateAmmoDropId,
  generateHealthDropId,
  generateProjectileId,
  isBossWave,
  generateDamageIndicatorId,
  generateImpactEffectId,
  getEnemyHealthMultiplier,
  getEnemySpeedMultiplier,
  getBossHealthMultiplier,
  getProjectileCountMultiplier
} from '../utils/gameUtils';

interface GameLoopProps {
  gameState: GameState;
  updateGameState: (updates: Partial<GameState>) => void;
  spawnEnemy: (type: Enemy['type']) => Enemy;
  gameOver: () => void;
  gameLoopRef: React.MutableRefObject<number | undefined>;
}

export const useGameLoop = ({ 
  gameState, 
  updateGameState, 
  spawnEnemy, 
  gameOver, 
  gameLoopRef,
}: GameLoopProps) => {
  // Simplified performance tracking
  const frameCount = useRef(0);

  const gameLoop = useCallback(() => {
    if (gameState.gameStatus !== 'playing') return;

    const gameArea = { width: 1000, height: 650 };
    frameCount.current++;

    // Update player position based on keys
    let newPlayerPos = { ...gameState.player.position };
    const moveSpeed = 5; // Increased from 3

    // Apply player knockback effect
    if (gameState.playerKnockback && gameState.playerKnockback.timeLeft > 0) {
      newPlayerPos.x += gameState.playerKnockback.velocity.x;
      newPlayerPos.y += gameState.playerKnockback.velocity.y;
    }

    if (gameState.keys['KeyW'] || gameState.keys['ArrowUp']) {
      newPlayerPos.y -= moveSpeed;
    }
    if (gameState.keys['KeyS'] || gameState.keys['ArrowDown']) {
      newPlayerPos.y += moveSpeed;
    }
    if (gameState.keys['KeyA'] || gameState.keys['ArrowLeft']) {
      newPlayerPos.x -= moveSpeed;
    }
    if (gameState.keys['KeyD'] || gameState.keys['ArrowRight']) {
      newPlayerPos.x += moveSpeed;
    }

    // Clamp player position
    newPlayerPos = clampPosition(newPlayerPos, { width: gameArea.width - 40, height: gameArea.height - 40 });

    // Initialize updated player early
    let updatedPlayer = {
      ...gameState.player,
      position: newPlayerPos,
    };

    // Update player knockback
    let updatedPlayerKnockback = gameState.playerKnockback;
    if (updatedPlayerKnockback && updatedPlayerKnockback.timeLeft > 0) {
      updatedPlayerKnockback = {
        velocity: {
          x: updatedPlayerKnockback.velocity.x * 0.85, // Decay
          y: updatedPlayerKnockback.velocity.y * 0.85
        },
        timeLeft: updatedPlayerKnockback.timeLeft - 50
      };
      if (updatedPlayerKnockback.timeLeft <= 0) {
        updatedPlayerKnockback = undefined;
      }
    }

    // Update enemy knockbacks
    let updatedEnemyKnockbacks = { ...gameState.enemyKnockbacks };
    Object.keys(updatedEnemyKnockbacks).forEach(enemyId => {
      const knockback = updatedEnemyKnockbacks[enemyId];
      if (knockback.timeLeft > 0) {
        updatedEnemyKnockbacks[enemyId] = {
          velocity: {
            x: knockback.velocity.x * 0.88, // Decay
            y: knockback.velocity.y * 0.88
          },
          timeLeft: knockback.timeLeft - 50,
          intensity: knockback.intensity * 0.9
        };
      } else {
        delete updatedEnemyKnockbacks[enemyId];
      }
    });

    // Update bullets
    const updatedBullets = gameState.bullets
      .map(bullet => ({
        ...bullet,
        position: {
          x: bullet.position.x + bullet.velocity.x,
          y: bullet.position.y + bullet.velocity.y,
        },
        distanceTraveled: bullet.distanceTraveled + Math.sqrt(
          bullet.velocity.x * bullet.velocity.x + bullet.velocity.y * bullet.velocity.y
        ),
      }))
      .filter(bullet => 
        isPositionInBounds(bullet.position, gameArea) && 
        bullet.distanceTraveled < bullet.range
      )
      .slice(0, 50); // Increased for better performance

    // Enhanced enemy updates with collision avoidance
    let updatedEnemies = gameState.enemies.map(enemy => {
      // Aplicar multiplicador de velocidad progresivo
      const speedMultiplier = getEnemySpeedMultiplier(gameState.wave);
      const adjustedSpeed = enemy.speed * speedMultiplier;
      let newPos = moveTowards(enemy.position, newPlayerPos, adjustedSpeed);
      
      // Apply enemy knockback effect
      const knockback = updatedEnemyKnockbacks[enemy.id];
      if (knockback) {
        newPos.x += knockback.velocity.x;
        newPos.y += knockback.velocity.y;
      }
      
      // Boss attack logic
      if (enemy.type === 'boss') {
        const now = Date.now();
        // Boss ataca más rápido en oleadas avanzadas
        const baseAttackCooldown = 800; // Vuelto al original
        const attackCooldown = Math.max(400, baseAttackCooldown - (gameState.wave * 15)); // Mínimo 400ms, reducción gradual
        const timeSinceLastAttack = now - (enemy.lastAttackTime || 0);
        
        if (timeSinceLastAttack > attackCooldown) {
          const dx = newPlayerPos.x - enemy.position.x;
          const dy = newPlayerPos.y - enemy.position.y;
          
          // Más proyectiles en oleadas avanzadas
          const projectileCount = Math.floor(3 * getProjectileCountMultiplier(gameState.wave));
          for (let i = 0; i < projectileCount; i++) {
            const spreadAngle = (i - Math.floor(projectileCount/2)) * 0.3;
            const angle = Math.atan2(dy, dx) + spreadAngle;
            
            const projectile: Projectile = {
              id: generateProjectileId(),
              position: { ...enemy.position },
              velocity: {
                x: Math.cos(angle) * (4 + gameState.wave * 0.1), // Velocidad balanceada
                y: Math.sin(angle) * (4 + gameState.wave * 0.1),
              },
              damage: Math.floor(15 + gameState.wave * 0.8), // Daño balanceado
              size: 8,
            };
            
            gameState.projectiles.push(projectile);
          }
          enemy.lastAttackTime = now;
        }
      }
      
      return {
        ...enemy,
        position: newPos,
      };
    });

    // Enhanced projectile updates
    let updatedProjectiles = gameState.projectiles
      .map(projectile => ({
        ...projectile,
        position: {
          x: projectile.position.x + projectile.velocity.x,
          y: projectile.position.y + projectile.velocity.y,
        },
      }))
      .filter(projectile => isPositionInBounds(projectile.position, gameArea))
      .slice(0, 25); // Balanced amount

    // Enhanced collision detection
    const bulletsToRemove = new Set<string>();
    const enemiesToRemove = new Set<string>();
    let newWeaponDrops: WeaponDrop[] = [];
    let newAmmoDrops = [];
    let newHealthDrops: HealthDrop[] = [];
    let newImpactEffects = [];

    updatedBullets.forEach(bullet => {
      updatedEnemies.forEach(enemy => {
        // Improved hitboxes - larger collision detection for bullets
        const bulletHitRadius = 8; // Increased from 6
        const enemyHitRadius = enemy.size * 0.8; // 80% of enemy size for better hit detection
        if (checkCollision(bullet.position, bulletHitRadius, enemy.position, enemyHitRadius)) {
          bulletsToRemove.add(bullet.id);
          
          // Create epic impact effect
          const particleCount = bullet.weaponType === 'shotgun' ? 8 : 
                               bullet.weaponType === 'sniper' ? 12 : 
                               bullet.weaponType === 'machinegun' ? 6 : 7;
          
          const particles = [];
          for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2 + Math.random() * 0.5;
            const speed = 3 + Math.random() * 4;
            const size = 2 + Math.random() * 3;
            
            particles.push({
              position: { ...bullet.position },
              velocity: {
                x: Math.cos(angle) * speed,
                y: Math.sin(angle) * speed
              },
              color: bullet.weaponType === 'sniper' ? '#8b5cf6' :
                     bullet.weaponType === 'shotgun' ? '#f97316' :
                     bullet.weaponType === 'machinegun' ? '#10b981' :
                     bullet.weaponType === 'rifle' ? '#ef4444' : '#fbbf24',
              size: size
            });
          }
          
          newImpactEffects.push({
            id: generateImpactEffectId(),
            position: { ...bullet.position },
            timeLeft: bullet.weaponType === 'sniper' ? 600 : 400,
            particles: particles,
            weaponType: bullet.weaponType
          });
          
          const newHealth = enemy.health - bullet.damage;
          if (newHealth <= 0) {
            enemiesToRemove.add(enemy.id);
            updatedPlayer.kills++;
            const scoreMultiplier = { zombie: 10, runner: 15, tank: 25, boss: 100 };
            updatedPlayer.score += scoreMultiplier[enemy.type];
            
            // Simple drops
            if (Math.random() < 0.25 && shouldDropWeapon(enemy.type)) {
              const weapon = getRandomWeapon(gameState.wave);
              newWeaponDrops.push({
                id: generateWeaponDropId(),
                position: { ...enemy.position },
                weapon,
                timeLeft: 15000,
              });
            }
            
            if (shouldDropAmmo(enemy.type)) {
              const ammoAmount = getAmmoAmount(enemy.type);
              newAmmoDrops.push({
                id: generateAmmoDropId(),
                position: { 
                  x: enemy.position.x + (Math.random() - 0.5) * 40,
                  y: enemy.position.y + (Math.random() - 0.5) * 40
                },
                ammoAmount,
                timeLeft: 10000,
              });
            }
            
            if (shouldDropHealth(enemy.type)) {
              const healAmount = getHealthAmount(enemy.type);
              newHealthDrops.push({
                id: generateHealthDropId(),
                position: { 
                  x: enemy.position.x + (Math.random() - 0.5) * 40,
                  y: enemy.position.y + (Math.random() - 0.5) * 40
                },
                healAmount,
                timeLeft: 12000,
              });
            }
          } else {
            const enemyIndex = updatedEnemies.findIndex(e => e.id === enemy.id);
            if (enemyIndex !== -1) {
              updatedEnemies[enemyIndex] = {
                ...updatedEnemies[enemyIndex],
                health: newHealth,
                isHit: true,
              };
              // No knockback from bullets - only visual hit effect
            }
          }
        }
      });
    });

    // Enhanced projectile collisions
    const projectilesToRemove = new Set<string>();
    let newDamageIndicators: DamageIndicator[] = [];
    let playerScreenShake = false;
    
    updatedProjectiles.forEach(projectile => {
      // Better player hitbox for projectiles
      const playerHitRadius = 25; // Slightly smaller for fairer gameplay
      if (checkCollision(projectile.position, projectile.size, updatedPlayer.position, playerHitRadius)) {
        projectilesToRemove.add(projectile.id);
        updatedPlayer.health -= projectile.damage;
        playerScreenShake = true;
        
        // No knockback from projectiles - only screen shake
        
        // Simple damage indicator
        newDamageIndicators.push({
          id: generateDamageIndicatorId(),
          position: { ...projectile.position },
          damage: projectile.damage,
          timeLeft: 800,
          velocity: { x: 0, y: -1 }
        });
      }
    });
    
    updatedProjectiles = updatedProjectiles.filter(projectile => !projectilesToRemove.has(projectile.id));

    const finalBullets = updatedBullets.filter(bullet => !bulletsToRemove.has(bullet.id));
    updatedEnemies = updatedEnemies.filter(enemy => !enemiesToRemove.has(enemy.id));

    // Simple drops management
    let updatedWeaponDrops = [...gameState.weaponDrops, ...newWeaponDrops]
      .map(drop => ({ ...drop, timeLeft: drop.timeLeft - 50 }))
      .filter(drop => drop.timeLeft > 0)
      .slice(0, 8);

    let updatedAmmoDrops = [...gameState.ammoDrops, ...newAmmoDrops]
      .map(drop => ({ ...drop, timeLeft: drop.timeLeft - 50 }))
      .filter(drop => drop.timeLeft > 0)
      .slice(0, 12);

    let updatedHealthDrops = [...gameState.healthDrops, ...newHealthDrops]
      .map(drop => ({ ...drop, timeLeft: drop.timeLeft - 50 }))
      .filter(drop => drop.timeLeft > 0)
      .slice(0, 8);

    // Simple pickups
    updatedWeaponDrops = updatedWeaponDrops.filter(drop => {
      if (checkCollision(drop.position, 30, updatedPlayer.position, 30)) {
        updatedPlayer = {
          ...updatedPlayer,
          currentWeapon: drop.weapon,
          ammo: drop.weapon.maxAmmo,
          maxAmmo: drop.weapon.maxAmmo,
          isReloading: false,
        };
        return false;
      }
      return true;
    });

    updatedAmmoDrops = updatedAmmoDrops.filter(drop => {
      if (checkCollision(drop.position, 24, updatedPlayer.position, 30)) {
        const newAmmo = Math.min(
          updatedPlayer.ammo + drop.ammoAmount,
          updatedPlayer.maxAmmo
        );
        updatedPlayer = {
          ...updatedPlayer,
          ammo: newAmmo,
        };
        return false;
      }
      return true;
    });

    updatedHealthDrops = updatedHealthDrops.filter(drop => {
      if (checkCollision(drop.position, 24, updatedPlayer.position, 30)) {
        const newHealth = Math.min(
          updatedPlayer.health + drop.healAmount,
          updatedPlayer.maxHealth
        );
        updatedPlayer = {
          ...updatedPlayer,
          health: newHealth,
        };
        return false;
      }
      return true;
    });

    // Simple melee combat
    
    if (gameState.isMeleeAttacking) {
      const meleeRange = 70;
      updatedEnemies.forEach(enemy => {
        const distance = calculateDistance(enemy.position, updatedPlayer.position);
        if (distance <= meleeRange) {
          const explosiveDamage = 150;
          
          const newHealth = enemy.health - explosiveDamage;
          if (newHealth <= 0) {
            enemiesToRemove.add(enemy.id);
            updatedPlayer.kills++;
            const scoreMultiplier = { zombie: 20, runner: 30, tank: 50, boss: 150 };
            updatedPlayer.score += scoreMultiplier[enemy.type];
            
            // Simple melee drops
            if (Math.random() < 0.35 && shouldDropWeapon(enemy.type)) {
              const weapon = getRandomWeapon(gameState.wave);
              newWeaponDrops.push({
                id: generateWeaponDropId(),
                position: { ...enemy.position },
                weapon,
                timeLeft: 15000,
              });
            }
            
            if (shouldDropAmmo(enemy.type)) {
              const ammoAmount = getAmmoAmount(enemy.type);
              newAmmoDrops.push({
                id: generateAmmoDropId(),
                position: { 
                  x: enemy.position.x + (Math.random() - 0.5) * 40,
                  y: enemy.position.y + (Math.random() - 0.5) * 40
                },
                ammoAmount,
                timeLeft: 10000,
              });
            }
            
            if (shouldDropHealth(enemy.type)) {
              const healAmount = getHealthAmount(enemy.type);
              newHealthDrops.push({
                id: generateHealthDropId(),
                position: { 
                  x: enemy.position.x + (Math.random() - 0.5) * 40,
                  y: enemy.position.y + (Math.random() - 0.5) * 40
                },
                healAmount,
                timeLeft: 12000,
              });
            }
          } else {
            const enemyIndex = updatedEnemies.findIndex(e => e.id === enemy.id);
            if (enemyIndex !== -1) {
              updatedEnemies[enemyIndex] = {
                ...updatedEnemies[enemyIndex],
                health: newHealth,
                isHit: true,
              };
              
              // Enhanced melee knockback
              const knockbackDistance = 35;
              const angle = Math.atan2(
                enemy.position.y - updatedPlayer.position.y,
                enemy.position.x - updatedPlayer.position.x
              );
              
              // Add powerful melee knockback effect
              updatedEnemyKnockbacks[enemy.id] = {
                velocity: {
                  x: Math.cos(angle) * knockbackDistance,
                  y: Math.sin(angle) * knockbackDistance
                },
                timeLeft: 500,
                intensity: 2.0 // More intense for melee
              };
            }
          }
        }
      });
    } else {
      updatedEnemies.forEach(enemy => {
        if (enemy.type === 'boss') return;
        // Better collision detection for enemy contact
        const playerContactRadius = 28; // Slightly smaller for fairer gameplay
        const enemyContactRadius = enemy.size * 0.7; // 70% of enemy size
        if (checkCollision(enemy.position, enemyContactRadius, updatedPlayer.position, playerContactRadius)) {
          // Daño de contacto balanceado
          const baseDamage = enemy.type === 'tank' ? 12 : enemy.type === 'runner' ? 6 : 8; // Daño base balanceado
          const waveDamageBonus = Math.floor(gameState.wave * 0.5); // Multiplicador balanceado
          const damage = baseDamage + waveDamageBonus;
          
          updatedPlayer.health -= damage;
          enemiesToRemove.add(enemy.id);
          playerScreenShake = true;
          
          // No knockback from enemy contact - only screen shake
          
          // Simple damage indicator
          newDamageIndicators.push({
            id: generateDamageIndicatorId(),
            position: { ...enemy.position },
            damage: damage,
            timeLeft: 800,
            velocity: { x: 0, y: -1 }
          });
        }
      });
    }

    // Simple melee charge regeneration
    const now = Date.now();
    const meleeRechargeTime = 6000 + (gameState.wave * 100); // Tiempo de recarga balanceado
    const timeSinceLastCharge = now - updatedPlayer.lastMeleeChargeTime;
    
    if (timeSinceLastCharge > meleeRechargeTime) {
      if (updatedPlayer.meleeCharges < updatedPlayer.maxMeleeCharges) {
        updatedPlayer.meleeCharges = updatedPlayer.maxMeleeCharges;
        updatedPlayer.lastMeleeChargeTime = now;
      }
    }
    
    updatedEnemies = updatedEnemies.filter(enemy => !enemiesToRemove.has(enemy.id));

    // Simple damage indicators
    let updatedDamageIndicators = [...gameState.damageIndicators, ...newDamageIndicators]
      .map(indicator => ({
        ...indicator,
        position: {
          x: indicator.position.x + indicator.velocity.x,
          y: indicator.position.y + indicator.velocity.y
        },
        timeLeft: indicator.timeLeft - 50
      }))
      .filter(indicator => indicator.timeLeft > 0)
      .slice(0, 6);

    // Update impact effects
    let updatedImpactEffects = [...gameState.impactEffects, ...newImpactEffects]
      .map(effect => ({
        ...effect,
        timeLeft: effect.timeLeft - 50,
        particles: effect.particles.map(particle => ({
          ...particle,
          position: {
            x: particle.position.x + particle.velocity.x,
            y: particle.position.y + particle.velocity.y
          },
          velocity: {
            x: particle.velocity.x * 0.95, // Decay
            y: particle.velocity.y * 0.95 + 0.1 // Gravity
          },
          size: particle.size * 0.98 // Shrink
        }))
      }))
      .filter(effect => effect.timeLeft > 0)
      .slice(0, 15); // Limit for performance
    if (updatedPlayer.health <= 0) {
      gameOver();
      return;
    }

    // Simple wave spawning
    let newWave = gameState.wave;
    let isBossWaveActive = false;
    
    if (updatedEnemies.length === 0) {
      newWave++;
      isBossWaveActive = isBossWave(newWave);
      
      if (isBossWaveActive) {
        const boss = spawnEnemy('boss');
        // Aplicar multiplicadores de dificultad al boss
        const healthMultiplier = getBossHealthMultiplier(newWave);
        boss.health = Math.floor(boss.health * healthMultiplier);
        boss.maxHealth = boss.health;
        updatedEnemies.push(boss);
      } else {
        const enemyCount = Math.min(getWaveEnemyCount(newWave), 20); // Enemigos balanceados
        
        for (let i = 0; i < enemyCount; i++) {
          const enemyType = getRandomEnemyType(newWave);
          const newEnemy = spawnEnemy(enemyType);
          
          // Aplicar multiplicadores de dificultad
          const healthMultiplier = getEnemyHealthMultiplier(newWave);
          newEnemy.health = Math.floor(newEnemy.health * healthMultiplier);
          newEnemy.maxHealth = newEnemy.health;
          
          updatedEnemies.push(newEnemy);
        }
      }
      
      // Reset enemy hit states for new wave
      updatedEnemies = updatedEnemies.map(enemy => ({
        ...enemy,
        isHit: false
      }));
    }

    // Reset hit states after processing
    updatedEnemies = updatedEnemies.map(enemy => ({
      ...enemy,
      isHit: false
    }));

    updateGameState({
      player: updatedPlayer,
      enemies: updatedEnemies,
      bullets: finalBullets,
      projectiles: updatedProjectiles,
      weaponDrops: updatedWeaponDrops,
      ammoDrops: updatedAmmoDrops,
      healthDrops: updatedHealthDrops,
      wave: newWave,
      isBossWave: isBossWaveActive,
      damageIndicators: updatedDamageIndicators,
      impactEffects: updatedImpactEffects,
      playerScreenShake: playerScreenShake,
      playerKnockback: updatedPlayerKnockback,
      enemyKnockbacks: updatedEnemyKnockbacks,
    });

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [gameState, updateGameState, spawnEnemy, gameOver, gameLoopRef]);

  useEffect(() => {
    if (gameState.gameStatus === 'playing') {
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    }

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameLoop, gameState.gameStatus]);
};