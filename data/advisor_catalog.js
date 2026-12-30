window.IOM_ADVISOR_CATALOG = {
  "meta": {
    "version": "1.0",
    "generatedAt": "2026-12-21",
    "wikiVersionRef": "v2.2.23"
  },
  "exportMappings": {
    "drones": [
      "Bear",
      "Chain",
      "Midas",
      "Frogger",
      "Elixir",
      "Starburst",
      "Veinseeker",
      "Void",
      "Angler",
      "Prism",
      "Minotaur"
    ],
    "gemUpgrades": [
      {
        "index": 0,
        "id": "pickaxe-damage",
        "name": "Pickaxe Damage",
        "baseMax": 10,
        "costFormula": "200 base (Store table order #1)",
        "notes": "+0.20x per level. Array index order in stats.gem_upgrades_array[6] is unverified vs Store table; example_export.json shows [22, 17, 17, 14, 22, 14] (two base-10 at [0],[4], two base-5 at [1],[2], two base-2 at [3],[5])."
      },
      {
        "index": 1,
        "id": "bomb-damage-capacity",
        "name": "Bomb Damage & Bomb Capacity",
        "baseMax": 10,
        "costFormula": "225 base (Store table order #2)",
        "notes": "+20% bomb damage & +10 capacity per level. Array index order in stats.gem_upgrades_array[6] is unverified vs Store table (likely index 4 in export)."
      },
      {
        "index": 2,
        "id": "banked-freebie-cap",
        "name": "Banked Freebie Cap",
        "baseMax": 2,
        "costFormula": "250 base (Store table order #3)",
        "notes": "+1 Freebie per level. Array index order in stats.gem_upgrades_array[6] is unverified vs Store table (likely index 3 or 5 in export)."
      },
      {
        "index": 3,
        "id": "chest-meter-fill-rate",
        "name": "Chest Meter Fill Rate",
        "baseMax": 5,
        "costFormula": "300 base (Store table order #4)",
        "notes": "5x per level (multiplicative). Array index order in stats.gem_upgrades_array[6] is unverified vs Store table (likely index 1 or 2 in export)."
      },
      {
        "index": 4,
        "id": "items-in-chests",
        "name": "Items Contained In Chests",
        "baseMax": 5,
        "costFormula": "650 base (Store table order #5)",
        "notes": "+1 item per level. Save chests until x13 (requires Minos Lv 5). Array index order in stats.gem_upgrades_array[6] is unverified vs Store table (likely index 1 or 2 in export)."
      },
      {
        "index": 5,
        "id": "ore-sell-price",
        "name": "Ore Sell Price",
        "baseMax": 2,
        "costFormula": "850 base (Store table order #6)",
        "notes": "+100% per level. Array index order in stats.gem_upgrades_array[6] is unverified vs Store table (likely index 3 or 5 in export)."
      }
    ],
    "pets": [
      {
        "index": 0,
        "id": "crab",
        "name": "Crab",
        "unlockReq": "OB17 (Pets unlock)"
      },
      {
        "index": 1,
        "id": "dwarf",
        "name": "Dwarf",
        "unlockReq": "OB17 + Total Pet Levels"
      },
      {
        "index": 2,
        "id": "duck",
        "name": "Duck",
        "unlockReq": "OB17 + Total Pet Levels"
      },
      {
        "index": 3,
        "id": "rabbit",
        "name": "Rabbit",
        "unlockReq": "OB17 + Total Pet Levels"
      },
      {
        "index": 4,
        "id": "penguin",
        "name": "Penguin",
        "unlockReq": "OB17 + Total Pet Levels"
      },
      {
        "index": 5,
        "id": "axolotl",
        "name": "Axolotl",
        "unlockReq": "World 2 recommended (Total Pet Levels)"
      },
      {
        "index": 6,
        "id": "whale",
        "name": "Whale",
        "unlockReq": "Total Pet Levels"
      },
      {
        "index": 7,
        "id": "totem",
        "name": "Totem",
        "unlockReq": "Total Pet Levels"
      },
      {
        "index": 8,
        "id": "happybot",
        "name": "Happy-Bot",
        "unlockReq": "Total Pet Levels"
      },
      {
        "index": 9,
        "id": "leprechaun",
        "name": "Leprechaun",
        "unlockReq": "Total Pet Levels (easiest via 12th Star in Stargazing)"
      },
      {
        "index": 10,
        "id": "starfish",
        "name": "Starfish",
        "unlockReq": "Total Pet Levels"
      },
      {
        "index": 11,
        "id": "dino",
        "name": "Dino",
        "unlockReq": "Total Pet Levels"
      },
      {
        "index": 12,
        "id": "mr-nibbles",
        "name": "Mr Nibbles",
        "unlockReq": "Total Pet Levels (World 3)"
      },
      {
        "index": 13,
        "id": "nagini",
        "name": "Nagini",
        "unlockReq": "Total Pet Levels"
      },
      {
        "index": 14,
        "id": "butterfly",
        "name": "Butterfly",
        "unlockReq": "310 Total Pet Levels (requires BH12 or Storm Serpent T1)"
      },
      {
        "index": 15,
        "id": "rhino",
        "name": "Rhino",
        "unlockReq": "Max Butterfly + DC13 (+5 Dwarf) or WQ19 (+5 Butterfly)"
      }
    ],
    "statues": [
      {
        "index": 0,
        "keyPrefix": "statue_0",
        "name": "Statue of Rhythm (Xanz)",
        "set1GemCost": 900,
        "gildGemCost": 1600,
        "platGemCost": 3500
      },
      {
        "index": 1,
        "keyPrefix": "statue_1",
        "name": "Statue of Awareness (Tor)",
        "set1GemCost": 900,
        "gildGemCost": 1600,
        "platGemCost": 3500
      },
      {
        "index": 2,
        "keyPrefix": "statue_2",
        "name": "Statue of Slaying (Dark)",
        "set1GemCost": 900,
        "gildGemCost": 1600,
        "platGemCost": 3500
      },
      {
        "index": 3,
        "keyPrefix": "statue_3",
        "name": "Statue of Appetite (Frozen)",
        "set1GemCost": 900,
        "gildGemCost": 1600,
        "platGemCost": 3500
      },
      {
        "index": 4,
        "keyPrefix": "statue_4",
        "name": "Statue of Friendship (Caulwik)",
        "set1GemCost": 900,
        "gildGemCost": 1600,
        "platGemCost": 3500
      },
      {
        "index": 5,
        "keyPrefix": "statue_5",
        "name": "Statue of Hygiene (Totefm)",
        "set1GemCost": 900,
        "gildGemCost": 1600,
        "platGemCost": 3500
      },
      {
        "index": 6,
        "keyPrefix": "statue_6",
        "name": "Statue of Artistry (Celio)",
        "set1GemCost": 900,
        "gildGemCost": 1600,
        "platGemCost": 3500
      },
      {
        "index": 7,
        "keyPrefix": "statue_7",
        "name": "Statue of Randomness (Jolly)",
        "set1GemCost": 900,
        "gildGemCost": 1600,
        "platGemCost": 3500
      },
      {
        "index": 8,
        "keyPrefix": "statue_8",
        "name": "Statue of Childhood (Salutem)",
        "set1GemCost": 900,
        "gildGemCost": 1600,
        "platGemCost": 3500
      }
    ],
    "autoCheckRules": [
      {
        "itemId": "buy-tier1-economy-skills",
        "rule": {
          "type": "skill_owned",
          "index": 21,
          "value": 1
        }
      },
      {
        "itemId": "unlock-early-suits-and-artifacts",
        "rule": {
          "type": "drone_owned",
          "index": 0,
          "value": 1
        }
      },
      {
        "itemId": "unlock-stonks-and-treasure-hunter",
        "rule": {
          "type": "skill_owned",
          "index": 30,
          "value": 1
        }
      },
      {
        "itemId": "ob18-coal-upgrades-and-chain-drone",
        "rule": {
          "type": "obelisk_gte",
          "index": null,
          "value": 18
        }
      },
      {
        "itemId": "ob19-push-checklist",
        "rule": {
          "type": "obelisk_gte",
          "index": null,
          "value": 19
        }
      },
      {
        "itemId": "unlock-stone-veins-and-statues",
        "rule": {
          "type": "statues_built_gte",
          "index": 1,
          "value": 9
        }
      },
      {
        "itemId": "reach-challenge-39-and-max-coal",
        "rule": {
          "type": "challenges_gte",
          "index": null,
          "value": 39
        }
      },
      {
        "itemId": "build-world-2-monument",
        "rule": {
          "type": "world_gte",
          "index": null,
          "value": 2
        }
      },
      {
        "itemId": "gild-all-9-w1-statues",
        "rule": {
          "type": "statues_gilded_gte",
          "index": 1,
          "value": 9
        }
      },
      {
        "itemId": "launch-stargazing-and-priority-stars",
        "rule": {
          "type": "obelisk_gte",
          "index": null,
          "value": 23
        }
      },
      {
        "itemId": "buy-veinmorpher-ctrlf-and-gen16",
        "rule": {
          "type": "skill_owned",
          "index": 38,
          "value": 1
        }
      },
      {
        "itemId": "ob26-poly-and-3rd-drone",
        "rule": {
          "type": "skill_owned",
          "index": 40,
          "value": 1
        }
      },
      {
        "itemId": "arch-a0-initial-and-minos-lv5",
        "rule": {
          "type": "obelisk_gte",
          "index": null,
          "value": 30
        }
      },
      {
        "itemId": "prep-void-drone-and-leprechaun",
        "rule": {
          "type": "drone_owned",
          "index": 7,
          "value": 1
        }
      },
      {
        "itemId": "execute-plat-strat-loop",
        "rule": {
          "type": "statues_plat_gte",
          "index": 1,
          "value": 9
        }
      },
      {
        "itemId": "hygiene-statue-workshop-trigger",
        "rule": {
          "type": "statues_plat_gte",
          "index": 1,
          "value": 9
        }
      },
      {
        "itemId": "start-fishing-and-poly-guppy",
        "rule": {
          "type": "obelisk_gte",
          "index": null,
          "value": 37
        }
      },
      {
        "itemId": "build-world-3-monument",
        "rule": {
          "type": "world_gte",
          "index": null,
          "value": 3
        }
      },
      {
        "itemId": "ob60-infernal-veins-stars-and-ob64",
        "rule": {
          "type": "obelisk_gte",
          "index": null,
          "value": 64
        }
      },
      {
        "itemId": "w3-statues-and-cthulhu-4th-drone",
        "rule": {
          "type": "statues_built_gte",
          "index": 2,
          "value": 9
        }
      },
      {
        "itemId": "fuel-gen-30-and-black-hole-butterfly",
        "rule": {
          "type": "black_hole_gte",
          "index": null,
          "value": 12
        }
      },
      {
        "itemId": "prepare-w4-monument-and-infernals",
        "rule": {
          "type": "world_gte",
          "index": null,
          "value": 4
        }
      },
      {
        "itemId": "arcanist-ob70-unlock-and-prep",
        "rule": {
          "type": "obelisk_gte",
          "index": null,
          "value": 70
        }
      }
    ]
  },
  "gemPriority": [
    {
      "id": "code-starter-pack",
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 0,
      "maxObelisk": 17,
      "minWorld": 1,
      "category": "Codes",
      "isCodeUnlock": true,
      "title": "Redeem Active Starter Codes (Gems, SP, Relic Chests & Gifts)",
      "costGems": 0,
      "costDisplay": "Free (Starter Codes)",
      "reason": "Menu → Options → Enter Code. Redeem KOSH, KOSHROUNDTWO, OSRS, TWENTYGIFTSPLS, TELLACONCODE, STICKERPACK (+ Cloud Save codes in the Redeemable Codes drawer below). Gifts scale with OB level (OB 30: 5x Arch Frags; OB 37: Sushi + 5x Fishing Ticks).",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Codes",
      "order": 1
    },
    {
      "id": "t1-perm-drone",
      "order": 2,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 0,
      "maxObelisk": 17,
      "title": "Permanent Drone",
      "costGems": 250,
      "costDisplay": "250 Gems",
      "category": "Gem Unlock",
      "reason": "More damage early and more skins later.",
      "check": {
        "type": "drone_count_gte",
        "index": null,
        "value": 2
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t1-pickaxe-dmg-10",
      "order": 3,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 0,
      "maxObelisk": 17,
      "title": "Pickaxe Damage → Level 10",
      "costGems": 2000,
      "costDisplay": "2,000 Gems",
      "category": "Gem Upgrade",
      "reason": "Early baseline damage requirement.",
      "check": {
        "type": "gem_upgrade_gte",
        "index": 0,
        "value": 10
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t1-battery-bomb",
      "order": 4,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 0,
      "maxObelisk": 17,
      "title": "Unlock Battery Bomb",
      "costGems": 1000,
      "costDisplay": "1,000 Gems",
      "category": "Gem Unlock",
      "reason": "Work on Bomb Capacity ASAP via Cherry + Battery loop.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t1-transmuter-bomb",
      "order": 5,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 0,
      "maxObelisk": 17,
      "title": "Unlock Transmuter Bomb",
      "costGems": 750,
      "costDisplay": "750 Gems",
      "category": "Gem Unlock",
      "reason": "Marks ores to drop bars; essential for crafting.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t1-megabomb",
      "order": 6,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 0,
      "maxObelisk": 17,
      "title": "Unlock Megabomb",
      "costGems": 500,
      "costDisplay": "500 Gems",
      "category": "Gem Unlock",
      "reason": "Required for Challenge 6.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t1-skill-gems-chests",
      "order": 7,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 4,
      "maxObelisk": 17,
      "title": "Skill: Gems & Chests",
      "costGems": 1000,
      "costDisplay": "250 (+750 prereqs)",
      "category": "Skill",
      "reason": "Direct gem income increase (+1 Freebie Gem, +1% Relic Chest).",
      "check": {
        "type": "skill_owned",
        "index": 10,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t1-skill-easy-progressor",
      "order": 8,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 4,
      "maxObelisk": 17,
      "title": "Skill: Easy Progressor",
      "costGems": 375,
      "costDisplay": "375 Gems",
      "category": "Skill",
      "reason": "Faster overall progression (-10% floor req, 1.2x PP & sell price).",
      "check": {
        "type": "skill_owned",
        "index": 7,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t1-skill-just-wait-faster",
      "order": 9,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 4,
      "maxObelisk": 17,
      "title": "Skill: Just Wait Faster",
      "costGems": 500,
      "costDisplay": "500 Gems",
      "category": "Skill",
      "reason": "Direct gem income increase (-60s Freebie Pack timer).",
      "check": {
        "type": "skill_owned",
        "index": 12,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t1-skill-chronokeeper",
      "order": 10,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 4,
      "maxObelisk": 17,
      "title": "Skill: Chronokeeper",
      "costGems": 1775,
      "costDisplay": "650 (+1,125 prereqs)",
      "category": "Skill",
      "reason": "Increases offline rewards (2x offline items & relics, +1 banked freebie).",
      "check": {
        "type": "skill_owned",
        "index": 15,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t1-skill-auto-bomber",
      "order": 11,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 4,
      "maxObelisk": 17,
      "title": "Skill: Auto-Bomber",
      "costGems": 2000,
      "costDisplay": "1,250 (+750 prereqs)",
      "category": "Skill",
      "reason": "Critical for overnight/offline play.",
      "check": {
        "type": "skill_owned",
        "index": 21,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t1-skill-free-great-price",
      "order": 12,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 4,
      "maxObelisk": 17,
      "title": "Skill: Free? That's A Great Price!",
      "costGems": 3000,
      "costDisplay": "1,500 (+1,500 prereqs)",
      "category": "Skill",
      "reason": "More gems (-60s Freebie timer, +2% Relic chance, 5% instant refresh).",
      "check": {
        "type": "skill_owned",
        "index": 25,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t1-skill-gem-bomb",
      "order": 13,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 4,
      "maxObelisk": 17,
      "title": "Skill: Gem Bomb",
      "costGems": 1000,
      "costDisplay": "625 (+375 prereqs)",
      "category": "Skill",
      "reason": "Major gem generation source (3% chance to drop a gem).",
      "check": {
        "type": "skill_owned",
        "index": 16,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "code-ob15-misc-card",
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 15,
      "maxObelisk": 17,
      "minWorld": 1,
      "category": "Codes",
      "isCodeUnlock": true,
      "code": "CODE",
      "title": "Redeem Code: CODE (Code Misc Card)",
      "costGems": 0,
      "costDisplay": "Free (Code: CODE)",
      "reason": "Unlocks the secret Code Misc Card once Obelisk 15 (Cards) is reached.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Codes",
      "order": 14
    },
    {
      "id": "t1-skill-stonks",
      "order": 15,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 17,
      "maxObelisk": 17,
      "title": "Skill: Stonks",
      "costGems": 9875,
      "costDisplay": "2,750 (+7,125 prereqs)",
      "category": "Skill",
      "reason": "More gems (+200 jackpot), items, and relics from Freebies.",
      "check": {
        "type": "skill_owned",
        "index": 30,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t1-skill-treasure-hunter",
      "order": 16,
      "tier": "Tier 1 (OB 0-17)",
      "minObelisk": 4,
      "maxObelisk": 17,
      "title": "Skill: Treasure Hunter",
      "costGems": 875,
      "costDisplay": "875 Gems",
      "category": "Skill",
      "reason": "Main source of Relic Chests for the rest of the game.",
      "check": {
        "type": "skill_owned",
        "index": 18,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t2-buy-pets",
      "order": 17,
      "tier": "Tier 2 (OB 17-29)",
      "minObelisk": 17,
      "maxObelisk": 29,
      "title": "Buy Pets as soon as they can be leveled",
      "costGems": 7851,
      "costDisplay": "7,851 (*9,601) Gems",
      "category": "Pets",
      "reason": "Skip Axolotl unless World 2 is unlocked.",
      "check": {
        "type": "pet_owned",
        "index": 4,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t2-gild-bomb-cards",
      "order": 18,
      "tier": "Tier 2 (OB 17-29)",
      "minObelisk": 17,
      "maxObelisk": 29,
      "title": "Gild Bomb Cards (Gem, Cherry, Battery, D20)",
      "costGems": 1250,
      "costDisplay": "1,250 Gems",
      "category": "Cards",
      "reason": "Highest ROI bomb cards for gem & capacity scaling.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t2-generators-16",
      "order": 19,
      "tier": "Tier 2 (OB 17-29)",
      "minObelisk": 18,
      "maxObelisk": 29,
      "title": "Upgrade Fuel Generators (target Lv 16)",
      "costGems": 4885,
      "costDisplay": "4,885 Gems",
      "category": "Drones",
      "reason": "Avoid over-investing early; can pause at Lv 11-13 and finish Lv 16 + Gasoline Guzzler later.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t2-stone-veins",
      "order": 20,
      "tier": "Tier 2 (OB 17-29)",
      "minObelisk": 19,
      "maxObelisk": 29,
      "title": "Unlock Stone Veins ASAP",
      "costGems": 0,
      "costDisplay": "—",
      "category": "Construct",
      "reason": "Alternate Statue → Vein → Statue; buy 2x Vein Spawn Rate if vein-bottlenecked.",
      "check": {
        "type": "vein_researched_gte",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t2-start-statues",
      "order": 21,
      "tier": "Tier 2 (OB 17-29)",
      "minObelisk": 19,
      "maxObelisk": 29,
      "title": "Build World 1 Statues",
      "costGems": 8100,
      "costDisplay": "8,100 Gems (all 9)",
      "category": "Construct",
      "reason": "Best order: Middle, Bottom-Left, Bottom-Middle, Middle-Right, Top-Left. Smoothest transition to W2.",
      "check": {
        "type": "statues_built_gte",
        "index": 1,
        "value": 9
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t2-world-2",
      "order": 22,
      "tier": "Tier 2 (OB 17-29)",
      "minObelisk": 19,
      "maxObelisk": 29,
      "title": "Build World 2 Monument",
      "costGems": 2000,
      "costDisplay": "2,000 Gems",
      "category": "Construct",
      "reason": "Unlocks cheap Contracts, Workshop, and Upgrades after 9 statues + 39 challenges.",
      "check": {
        "type": "world_gte",
        "index": null,
        "value": 2
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "code-w2-worldtwobaby",
      "tier": "Tier 2 (OB 17-29)",
      "minObelisk": 19,
      "maxObelisk": 29,
      "minWorld": 2,
      "category": "Codes",
      "isCodeUnlock": true,
      "code": "WORLDTWOBABY",
      "title": "Redeem Code: WORLDTWOBABY (20x Gifts)",
      "costGems": 0,
      "costDisplay": "Free (20x Gifts)",
      "reason": "Unlocks after building the World 2 Monument. Open Gifts after OB 30/37 for better pool scaling if patient.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Codes",
      "order": 23
    },
    {
      "id": "t3-gild-bar-ore-cards",
      "order": 24,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Gild Bar & Ore cards for Statue/Challenge goals",
      "costGems": 0,
      "costDisplay": "—",
      "category": "Cards",
      "reason": "15 bar & ore cards required later (Extreme Challenge 5).",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-gild-9-statues",
      "order": 25,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Gild all 9 World 1 Statues",
      "costGems": 14400,
      "costDisplay": "14,400 Gems",
      "category": "Construct",
      "reason": "Massive progression boost and required for Extreme Challenge 6.",
      "check": {
        "type": "statues_gilded_gte",
        "index": 1,
        "value": 9
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-gen-16",
      "order": 26,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Finish Generator Level 16",
      "costGems": 4885,
      "costDisplay": "4,885 Gems",
      "category": "Drones",
      "reason": "Supports sustained drone fueling.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-unlock-taurus-gemini",
      "order": 27,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 23,
      "maxObelisk": 36,
      "title": "Unlock Taurus and Gemini Stars",
      "costGems": 1250,
      "costDisplay": "1,250 Gems",
      "category": "Stargazing",
      "reason": "Fuel Stargazing (Starburst) Drone early to speed up.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-skill-veinmorpher",
      "order": 28,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Skill: Veinmorpher",
      "costGems": 11250,
      "costDisplay": "11,250 Gems",
      "category": "Skill",
      "reason": "Active play with autobombing & Stargazing jumpstart.",
      "check": {
        "type": "skill_owned",
        "index": 33,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-skill-ctrlf",
      "order": 29,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Skill: Ctrl+F 'Stars'",
      "costGems": 15000,
      "costDisplay": "15,000 Gems",
      "category": "Skill",
      "reason": "Automates star following for better offline gains.",
      "check": {
        "type": "skill_owned",
        "index": 38,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-buy-all-pets",
      "order": 30,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Buy all available Pets",
      "costGems": 4750,
      "costDisplay": "4,750 Gems",
      "category": "Pets",
      "reason": "Unlocks key multipliers and builds toward Leprechaun.",
      "check": {
        "type": "pet_owned",
        "index": 9,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-unlock-stars-4-12",
      "order": 31,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Unlock Stars 4-12 (Virgo, Scorpio, Pisces)",
      "costGems": 18000,
      "costDisplay": "18,000 Gems",
      "category": "Stargazing",
      "reason": "Mainly Virgo & Scorpio; 12th Star helps unlock 10th pet.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-gild-elixir-drone",
      "order": 32,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Gild Elixir Drone Card",
      "costGems": 1000,
      "costDisplay": "1,000 Gems",
      "category": "Cards",
      "reason": "Elixir card is top drone card priority.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-crab-quest-skin",
      "order": 33,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Crab Quest Skin (Optional)",
      "costGems": 1500,
      "costDisplay": "1,500 Gems",
      "category": "Pets",
      "reason": "Only relevant quest at this point (not strictly necessary).",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide",
      "optional": true
    },
    {
      "id": "t3-items-in-chests-13",
      "order": 34,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Gem Upgrade: Items in Chests to x13",
      "costGems": 7800,
      "costDisplay": "7,800 Gems",
      "category": "Gem Upgrade",
      "reason": "Save Chests until x13 — requires Minos Lv 5 from Archaeology.",
      "check": {
        "type": "gem_upgrade_gte",
        "index": 4,
        "value": 13
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-skill-tons-of-damage",
      "order": 35,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Skill: Tons of Damage (+ prereq)",
      "costGems": 8700,
      "costDisplay": "8,700 Gems (4,500 + 4,200)",
      "category": "Skill",
      "reason": "Prereq for Polychrome Cards and 2x Pickaxe Damage.",
      "check": {
        "type": "skill_owned",
        "index": 37,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-skill-poly-cards",
      "order": 36,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Skill: This Is Gonna Take A While..",
      "costGems": 5000,
      "costDisplay": "5,000 Gems",
      "category": "Skill",
      "reason": "Unlocks Polychrome Cards (2x → 4x multipliers).",
      "check": {
        "type": "skill_owned",
        "index": 39,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-gild-ore-f60",
      "order": 37,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Gild Ore Cards up to Floor 60",
      "costGems": 9000,
      "costDisplay": "~9,000 Gems (8,930 exact)",
      "category": "Cards",
      "reason": "Step 1 of Plat Statues prep.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-gild-bar-f60",
      "order": 38,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Gild Bar Cards up to Floor 60",
      "costGems": 9000,
      "costDisplay": "~9,000 Gems (8,930 exact)",
      "category": "Cards",
      "reason": "Step 2 of Plat Statues prep.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-skill-threes-a-crowd",
      "order": 39,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 30,
      "maxObelisk": 36,
      "title": "Skill: Three's a Crowd",
      "costGems": 5000,
      "costDisplay": "5,000 Gems",
      "category": "Skill",
      "reason": "3rd Drone slot (run Void + Chain + Elixir for Plat Strat).",
      "check": {
        "type": "skill_owned",
        "index": 40,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t3-plat-strat",
      "order": 40,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 35,
      "maxObelisk": 36,
      "title": "Execute Plat Strat (All 9 W1 Statues)",
      "costGems": 32500,
      "costDisplay": "31,500–32,500 Gems",
      "category": "Construct",
      "reason": "Platinize all 9 W1 Statues per Platinize Statues Guide.",
      "check": {
        "type": "statues_plat_gte",
        "index": 1,
        "value": 9
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide",
      "focusW3": true
    },
    {
      "id": "t3-skill-poly-power",
      "order": 41,
      "tier": "Tier 3 (OB 30-36)",
      "minObelisk": 35,
      "maxObelisk": 36,
      "title": "Skill: Polychrome Power",
      "costGems": 6250,
      "costDisplay": "6,250 Gems",
      "category": "Skill",
      "reason": "Scales Pickaxe Damage, Ore Sell Price, and Exp per Poly Card.",
      "check": {
        "type": "skill_owned",
        "index": 41,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide",
      "focusW3": true
    },
    {
      "id": "gild-void-misc-card",
      "tier": "Pre/Post Plat Cleanup (OB 35-42)",
      "minObelisk": 35,
      "maxObelisk": 42,
      "title": "Gild Void Portal Misc Card",
      "costGems": 1500,
      "costDisplay": "1,500 Gems",
      "category": "Cards",
      "reason": "Void Portal Multiplier 1.05x → 1.10x Gilded → 1.20x Polychrome.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 42
    },
    {
      "id": "gild-world1-misc-card",
      "tier": "Pre/Post Plat Cleanup (OB 35-42)",
      "minObelisk": 35,
      "maxObelisk": 42,
      "title": "Gild World 1 Misc Card",
      "costGems": 1500,
      "costDisplay": "1,500 Gems",
      "category": "Cards",
      "reason": "Golden Floor Multiplier 1.06x → 1.12x Gilded → 1.24x Polychrome.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 43
    },
    {
      "id": "gild-world2-misc-card",
      "tier": "Pre/Post Plat Cleanup (OB 35-42)",
      "minObelisk": 35,
      "maxObelisk": 42,
      "title": "Gild World 2 Misc Card",
      "costGems": 1500,
      "costDisplay": "1,500 Gems",
      "category": "Cards",
      "reason": "Rainbow Floor Multiplier 1.06x → 1.12x Gilded → 1.24x Polychrome.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 44
    },
    {
      "id": "gild-penguin-pet-card",
      "tier": "Pre/Post Plat Cleanup (OB 35-42)",
      "minObelisk": 35,
      "maxObelisk": 42,
      "title": "Gild Penguin Pet Card",
      "costGems": 1350,
      "costDisplay": "1,350 Gems",
      "category": "Cards",
      "reason": "Golden Floor Multi +1x → +2x Gilded → +4x Polychrome.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 45
    },
    {
      "id": "gild-axolotl-pet-card",
      "tier": "Pre/Post Plat Cleanup (OB 35-42)",
      "minObelisk": 35,
      "maxObelisk": 42,
      "title": "Gild Axolotl Pet Card",
      "costGems": 1500,
      "costDisplay": "1,500 Gems",
      "category": "Cards",
      "reason": "Bar Craft Cost -3% → -6% Gilded → -10% Polychrome.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 46
    },
    {
      "id": "gild-leprechaun-pet-card",
      "tier": "Pre/Post Plat Cleanup (OB 35-42)",
      "minObelisk": 35,
      "maxObelisk": 42,
      "title": "Gild Leprechaun Pet Card",
      "costGems": 2100,
      "costDisplay": "2,100 Gems",
      "category": "Cards",
      "reason": "Rainbow Floor Multiplier +10% → +20% Gilded → +30% Polychrome.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "requires": {
        "petIndex": 9,
        "minLevel": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 47
    },
    {
      "id": "buy-leprechaun-skin",
      "tier": "Pre/Post Plat Cleanup (OB 35-42)",
      "minObelisk": 35,
      "maxObelisk": 42,
      "title": "Buy Leprechaun Skin (Plutonium Paddy)",
      "costGems": 1900,
      "costDisplay": "1,900 Gems",
      "category": "Pets",
      "reason": "Rainbow Floor Chance +1% & Leprechaun Level Up Chance +15% (unlocks at Leprechaun Lv 5).",
      "check": {
        "type": "pet_skin_a_owned",
        "index": 9,
        "value": 1
      },
      "requires": {
        "petIndex": 9,
        "minLevel": 5
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Pets",
      "order": 48
    },
    {
      "id": "buy-penguin-quest",
      "tier": "Pre/Post Plat Cleanup (OB 35-42)",
      "minObelisk": 35,
      "maxObelisk": 42,
      "title": "Buy Penguin Quest (Count Waddle — Optional)",
      "costGems": 3500,
      "costDisplay": "3,500 Gems",
      "category": "Pets",
      "reason": "Golden Floor Multi +2%/Rank & Rainbow Floor Chance +0.25%/Rank (unlocks at Penguin Lv 10).",
      "check": {
        "type": "pet_quest_owned",
        "index": 4,
        "value": 1
      },
      "requires": {
        "petIndex": 4,
        "minLevel": 10
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Pets",
      "order": 49,
      "optional": true
    },
    {
      "id": "t4-lootbug-buffs",
      "order": 50,
      "tier": "Post-Plat Beginnings (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 42,
      "title": "1. First Steps (ob37-41): Gem Income Priority, Stargazing & Hold Gifts for OB60",
      "costGems": 115,
      "costDisplay": "115+ Gems (ongoing)",
      "category": "Lootbugs",
      "reason": "HOLD GIFTS until OB60 (20x better at OB60)! Follow the 🎣ob37-41 gem income priority order in full. Focus stargazing in the same priority order and gild stars as you do them.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide",
      "focusW3": true
    },
    {
      "id": "t4-outstanding-gem-shop",
      "tier": "Post-Plat Beginnings (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 42,
      "focusW3": true,
      "title": "Store Gem Upgrade Cap (Post-Plat Hygiene): Chest Items, Pickaxe Dmg & Freebie Cap",
      "costGems": 0,
      "costDisplay": "Varies (Gem Shop)",
      "category": "Gem Upgrade",
      "reason": "Unlocked after Plat Hygiene: buy items in chest, pickaxe damage, and freebie cap NOW. Save bomb capacity/damage for Step 3 (Gilding All Cards).",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide",
      "order": 51
    },
    {
      "id": "buy-whale-quest",
      "tier": "Post-Plat Beginnings (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 42,
      "title": "Buy Whale Quest (Blubbercore)",
      "costGems": 4500,
      "costDisplay": "4,500 Gems",
      "category": "Pets",
      "reason": "Gem Bomb Gem Chance +0.10%/Rank & Banked Lootbugs (unlocks at Whale Lv 10).",
      "check": {
        "type": "pet_quest_owned",
        "index": 6,
        "value": 1
      },
      "requires": {
        "petIndex": 6,
        "minLevel": 10
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Pets",
      "order": 52,
      "focusW3": true
    },
    {
      "id": "buy-whale-skin",
      "tier": "Post-Plat Beginnings (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 42,
      "title": "Buy Whale Skin (Meltdown Moby)",
      "costGems": 1600,
      "costDisplay": "1,600 Gems",
      "category": "Pets",
      "reason": "Lootbug Gem Cost -2 & Whale Level Up Chance +15% (unlocks at Whale Lv 5).",
      "check": {
        "type": "pet_skin_a_owned",
        "index": 6,
        "value": 1
      },
      "requires": {
        "petIndex": 6,
        "minLevel": 5
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Pets",
      "order": 53,
      "focusW3": true
    },
    {
      "id": "gild-whale-pet-card",
      "tier": "Post-Plat Beginnings (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 42,
      "title": "Gild Whale Pet Card",
      "costGems": 1650,
      "costDisplay": "1,650 Gems",
      "category": "Cards",
      "reason": "Triple Lootbug Chance +5% → +10% Gilded → +15% Polychrome.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 54,
      "focusW3": true
    },
    {
      "id": "gild-duck-pet-card",
      "tier": "Post-Plat Beginnings (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 42,
      "title": "Gild Duck Pet Card",
      "costGems": 1050,
      "costDisplay": "1,050 Gems",
      "category": "Cards",
      "reason": "Lootbug Spawn Rate +5% → +10% Gilded → +15% Polychrome.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 55,
      "focusW3": true
    },
    {
      "id": "gild-lootbug-misc-card",
      "tier": "Post-Plat Beginnings (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 42,
      "title": "Gild Lootbug Misc Card",
      "costGems": 1500,
      "costDisplay": "1,500 Gems",
      "category": "Cards",
      "reason": "Lootbug Loot Multiplier +10% → +20% Gilded → +30% Polychrome.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 56,
      "focusW3": true
    },
    {
      "id": "t4-skill-leprechauns-legacy",
      "tier": "Post-Plat Beginnings (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 42,
      "focusW3": true,
      "title": "Skill: Leprechaun's Legacy",
      "costGems": 5625,
      "costDisplay": "5,625 Gems (45 SP)",
      "category": "Skill",
      "reason": "1.10x All Star Multi, Vein Income Multi, Golden Floor Multi, and Bomb Recharge Rate.",
      "check": {
        "type": "skill_owned",
        "index": 55,
        "value": 1,
        "skillId": "leprechauns-legacy"
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Skill-Tree",
      "order": 57
    },
    {
      "id": "gild-freebie-misc-card",
      "tier": "Post-Plat Beginnings (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 42,
      "title": "Gild Freebie Misc Card",
      "costGems": 1500,
      "costDisplay": "1,500 Gems",
      "category": "Cards",
      "reason": "Freebie Gems +1 → +2 Gilded → +4 Polychrome.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 58,
      "focusW3": true
    },
    {
      "id": "gild-relic-misc-card",
      "tier": "Post-Plat Beginnings (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 42,
      "title": "Gild Relic Misc Card",
      "costGems": 1500,
      "costDisplay": "1,500 Gems",
      "category": "Cards",
      "reason": "Freebie Bonus Relic Chance +1% → +2% Gilded → +4% Polychrome (very easy Polychrome).",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 59,
      "focusW3": true
    },
    {
      "id": "gild-store-misc-card",
      "tier": "Post-Plat Beginnings (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 42,
      "title": "Gild Store Misc Card",
      "costGems": 1500,
      "costDisplay": "1,500 Gems",
      "category": "Cards",
      "reason": "Freebie Timer -2s → -4s Gilded → -6s Polychrome (very easy Polychrome).",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 60,
      "focusW3": true
    },
    {
      "id": "gild-remaining-misc-cards",
      "tier": "Post-Plat Beginnings (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 42,
      "title": "Gild All Remaining Misc Cards (Skip Celio's Hat & Julk)",
      "costGems": 1500,
      "costDisplay": "1,500 Gems each",
      "category": "Cards",
      "reason": "Finish remaining useful Misc cards; defer Celio's Hat & Julk until later.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 61
    },
    {
      "id": "t4-defeat-ob42",
      "tier": "Post-Plat Beginnings (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 42,
      "focusW3": true,
      "title": "Reset Contracts (Stargazing / Speed / Pickaxe Dmg) & Defeat OB 42",
      "costGems": 0,
      "costDisplay": "OB 42 Milestone",
      "category": "Core",
      "reason": "Before the long 'Gild All Remaining' grind, reset contracts for Stargazing, Game Speed & Pickaxe Damage and push Obelisks to OB 42 to unlock World 3.",
      "check": {
        "type": "obelisk_gte",
        "index": null,
        "value": 42
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Progression_Guide",
      "order": 62
    },
    {
      "id": "t4-world-3",
      "tier": "Quick W3 Dip (OB 42+)",
      "minObelisk": 42,
      "maxObelisk": 59,
      "w3QuickDip": true,
      "title": "Build World 3 Construct (Unlock W3)",
      "costGems": 7500,
      "costDisplay": "7,500 Gems + Veins",
      "category": "Construct",
      "reason": "OB 42+ Quick W3 Dip: build W3 Monument (7,500 Gems + 750k Valley/Jungle/Volcano Veins), grab Orion Star, then resume remaining OB 37–42 steps.",
      "check": {
        "type": "world_gte",
        "index": null,
        "value": 3
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Construct#Monuments",
      "order": 63
    },
    {
      "id": "code-w3-wthreeptwo",
      "tier": "Quick W3 Dip (OB 42+)",
      "minObelisk": 42,
      "maxObelisk": 59,
      "minWorld": 3,
      "w3QuickDip": true,
      "category": "Codes",
      "isCodeUnlock": true,
      "code": "WTHREEPTWO",
      "title": "Redeem Code: WTHREEPTWO (30x Gifts)",
      "costGems": 0,
      "costDisplay": "Free (30x Gifts)",
      "reason": "Unlocks after building the World 3 Monument. Gives 30x Gifts (includes Sushi & 5x Fishing Ticks at OB 37+).",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Codes",
      "order": 64
    },
    {
      "id": "t4-orion-star",
      "order": 65,
      "tier": "Quick W3 Dip (OB 42+)",
      "minObelisk": 42,
      "maxObelisk": 59,
      "title": "Quick W3 Dip: Veins to Jurassic (63,663) → Telescope Lv 14 → Orion Star",
      "costGems": 3500,
      "costDisplay": "3,500 Gems",
      "category": "Stargazing",
      "reason": "Unlock all veins up to Jurassic, gather 63,663 Jurassic Veins (Veinseeker + Bear w/ Chaos Totems), upgrade Telescope to Lv 14, and buy Orion Star (100x craft & golden ore chance; farm W2 floors 65 & 69, avoid 67).",
      "check": {
        "type": "star_level_gte",
        "index": 13,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide",
      "w3QuickDip": true
    },
    {
      "id": "gild-remaining-all-cards",
      "tier": "Post-Plat Completionist Grind (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 59,
      "title": "3. Gild All Cards (Skip Celio's Hat & Julk) + Bomb Cap/Dmg Store Upgrades",
      "costGems": 0,
      "costDisplay": "Varies",
      "category": "Cards",
      "reason": "Buy remaining pet quests except Happy-Bot, Leprechaun & Starfish. Buy bomb capacity/damage store gem upgrades here. Gild fishing & arch cards as received (do NOT spend banked seconds!). Gild every other card except Celio's Hat & Julk (cheap/easy poly cards boost damage). Buy W3 for stars 13/14 when out of stars; only farm star 14 on floors 65 or 69.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Cards",
      "order": 66
    },
    {
      "id": "buy-axolotl-skin",
      "tier": "Post-Plat Completionist Grind (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 59,
      "title": "Buy Axolotl Skin (Dorp)",
      "costGems": 1500,
      "costDisplay": "1,500 Gems",
      "category": "Pets",
      "reason": "Fuel Duration +10% & Axolotl Level Up Chance +15% (unlocks at Axolotl Lv 5).",
      "check": {
        "type": "pet_skin_a_owned",
        "index": 5,
        "value": 1
      },
      "requires": {
        "petIndex": 5,
        "minLevel": 5
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Pets",
      "order": 67
    },
    {
      "id": "buy-remaining-pet-skins",
      "tier": "Post-Plat Completionist Grind (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 59,
      "title": "Buy All Remaining Pet Skins",
      "costGems": 0,
      "costDisplay": "Varies (Pets)",
      "category": "Pets",
      "reason": "Buy remaining Pet Skins alongside Obelisk pushes and W3 prep.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Pets",
      "order": 68
    },
    {
      "id": "buy-remaining-pet-quests",
      "tier": "Post-Plat Completionist Grind (OB 37-42)",
      "minObelisk": 37,
      "maxObelisk": 59,
      "title": "Buy All Remaining Pet Quests (Skip Happy-Bot, Leprechaun & Starfish)",
      "costGems": 0,
      "costDisplay": "Varies (Pets)",
      "category": "Pets",
      "reason": "Complete remaining Pet Quests except Happy-Bot, Leprechaun, and Starfish.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Pets",
      "order": 69
    },
    {
      "id": "t4-dionysus-idol",
      "tier": "OB 42+ Archaeology Subsection",
      "minObelisk": 42,
      "maxObelisk": 59,
      "title": "2. Arch till Dionysus 5 (Lv 50 Condition) & Drone Coal Priority",
      "costGems": 0,
      "costDisplay": "Banked Seconds (Arch)",
      "category": "Archaeology",
      "reason": "Follow 🗿ob42-50: Block Bonker → Card Gilds → Axolotl quest → Gem Upgrades → Avada. Once Frag Gain is maxed, pause further arch gem upgrades and spend banked seconds to rush Dio 5. If not yet Lv 50, spend seconds to hit Lv 50 and put epic frags into epic upgrades along the way. Drone tab priority while/after Dio 5: Coal Production > Drone Suit Upgrade Cap > Fuel Duration > Fuel Save Chance (+ Coal Cap as needed). Stop using banked seconds after Dio 5.",
      "check": {
        "type": "idol_gte",
        "index": 12,
        "value": 5
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Archaeology_Guide",
      "order": 70
    },
    {
      "id": "t4-arch-gem-upgrades",
      "order": 71,
      "tier": "OB 42+ Archaeology Subsection",
      "minObelisk": 42,
      "maxObelisk": 59,
      "title": "4. Finish Arch Gem Upgrades: Frag Gain FIRST → (Pause for Dio 5) → Stamina → XP",
      "costGems": 78327,
      "costDisplay": "~78,327 Gems",
      "category": "Archaeology",
      "reason": "Max Fragment Gain (20,790) FIRST, then pause arch gem upgrades & use banked seconds to rush Dio 5 (with Lv 50 condition). After Step 3 (Gilding All Cards), resume 🗿ob42-50: finish remaining Arch Gem Upgrades (Stamina 39,320 → XP 18,217), max Dio 5 coal upgrades (except coal capacity & drone exp), then spend remaining banked seconds.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t4-gen-20",
      "order": 72,
      "tier": "OB 42+ Archaeology Subsection",
      "minObelisk": 42,
      "maxObelisk": 59,
      "title": "4. Generator Lv 20 (Idol Req) + Vydn Misc Card",
      "costGems": 18105,
      "costDisplay": "18,105 Gems",
      "category": "Drones",
      "reason": "Once Arch Gem upgrades & Dio 5 coal upgrades (except coal capacity & drone exp) are maxed, push Generator to Lv 20 for an idol requirement; grab & gild Vydn Misc card.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t4-fishing-30k-50k",
      "order": 73,
      "tier": "OB 42+ Fishing Subsection",
      "minObelisk": 42,
      "maxObelisk": 59,
      "title": "5. Fishing: 25–50k Gems → Lootbug Fishing Ticks (Disable Minnie's DLC)",
      "costGems": 40000,
      "costDisplay": "25,000–50,000 Gems",
      "category": "Fishing",
      "reason": "Follow Let's Go Fishing spreadsheet for enhancements. At 25–50k gems invested, start buying fishing ticks from lootbugs. Disable Minnie's DLC so gems focus on docks/fish gain, not notices. Once you reach 999% on D1 Guppy, polychrome the Guppy card for the Poseidon idol.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Fishing"
    },
    {
      "id": "t4-fishing-enhance",
      "order": 74,
      "tier": "OB 42+ Fishing Subsection",
      "minObelisk": 42,
      "maxObelisk": 59,
      "title": "5. ~200k Fishing Gems → Token Multiplier (5–9 Lvls if short) → W3 Debuff Notice",
      "costGems": 200000,
      "costDisplay": "~200,000+ Gems",
      "category": "Fishing",
      "reason": "Invest gems in Fishing until ~200k invested (Minnie's DLC OFF), then go for the W3 Debuff removal notice. If hitting a 3 D6 fish requirement and missing tokens, buy Token Multiplier enhancement until affordable (5–9 levels). You can optionally do 1–3 W3 statues here.",
      "check": {
        "type": "fishing_notice_gte",
        "index": 14,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t4-fishing-t1-docks-and-notices",
      "tier": "OB 42+ Fishing Subsection",
      "minObelisk": 42,
      "maxObelisk": 59,
      "title": "6. Unlock OB60: Progress W3, New Workshop, Auto Prestige & Poly Happy-Bot / Max Dwarf",
      "costGems": 0,
      "costDisplay": "OB 60 Prep",
      "category": "Fishing",
      "reason": "Progress through W3 with debuff removed while focusing on new workshop upgrades and remaining statues. Buy Auto Prestige and grab poly Happy-Bot card / max Dwarf if you haven't already. Open your held gifts AFTER hitting OB60 (20x better)!",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Fishing",
      "order": 75
    },
    {
      "id": "t5-w3-statues",
      "order": 76,
      "tier": "Tier 5 (OB 60-65)",
      "minObelisk": 60,
      "maxObelisk": 65,
      "title": "Build all 9 World 3 Statues",
      "costGems": 54000,
      "costDisplay": "54,000 Gems",
      "category": "Construct",
      "reason": "Build all 9 W3 statues before touching fishing tributes.",
      "check": {
        "type": "statues_built_gte",
        "index": 2,
        "value": 9
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t5-tributes-p1",
      "order": 77,
      "tier": "Tier 5 (OB 60-65)",
      "minObelisk": 60,
      "maxObelisk": 65,
      "title": "Tributes Phase 1 & Leg Card Gilds",
      "costGems": 290000,
      "costDisplay": "290,000 Gems",
      "category": "Fishing",
      "reason": "Order: D1T1 → D2T1 → Gild D2 Leg Card → Gild D1 Leg Card → D1T2.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t5-w3-gild-plat-2-4",
      "order": 78,
      "tier": "Tier 5 (OB 60-65)",
      "minObelisk": 60,
      "maxObelisk": 65,
      "title": "W3 Statue Gilds & 2-4 Statue Plats",
      "costGems": 382500,
      "costDisplay": "295,000–470,000 Gems",
      "category": "Construct",
      "reason": "Should have Dino Lv 10 by now (Plats 3-4 harder for F2P).",
      "check": {
        "type": "statues_gilded_gte",
        "index": 2,
        "value": 9
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t5-tributes-p2",
      "order": 79,
      "tier": "Tier 5 (OB 60-65)",
      "minObelisk": 60,
      "maxObelisk": 65,
      "title": "Tributes Phase 2 (D2T2 & D5T1)",
      "costGems": 225000,
      "costDisplay": "150,000–300,000 Gems",
      "category": "Fishing",
      "reason": "D2T2 (Elixir crits), then D5T1 if caught. Should have Mr. Nibbles unlocked.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t5-fishing-enhance-2m",
      "order": 80,
      "tier": "Tier 5 (OB 60-65)",
      "minObelisk": 60,
      "maxObelisk": 65,
      "title": "Fishing Enhance Upgrades (~2M total)",
      "costGems": 1050000,
      "costDisplay": "900,000–1,200,000 Gems",
      "category": "Fishing",
      "reason": "Aim for ~2M total gems invested in fishing before Cthulhu.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t5-cthulhu-t1-t2",
      "order": 81,
      "tier": "Tier 5 (OB 60-65)",
      "minObelisk": 60,
      "maxObelisk": 65,
      "title": "Cthulhu T1 & T2 (4th Drone)",
      "costGems": 925000,
      "costDisplay": "925,000 Gems",
      "category": "Fishing",
      "reason": "D6T1 (-10% Dock Ticks) & D6T2 (+1 Mining Drone).",
      "check": {
        "type": "drone_count_gte",
        "index": null,
        "value": 4
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t5-gild-rest-leg-fish",
      "order": 82,
      "tier": "Tier 5 (OB 60-65)",
      "minObelisk": 60,
      "maxObelisk": 65,
      "title": "Gild remaining Legendary Fish Cards",
      "costGems": 0,
      "costDisplay": "—",
      "category": "Cards",
      "reason": "Gild all before entering Tier 2 Fishing (~OB 62).",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "t5-w3-plat-5-9",
      "order": 83,
      "tier": "Tier 5 (OB 60-65)",
      "minObelisk": 62,
      "maxObelisk": 65,
      "title": "W3 Statue Plats 5-9 & T2 Fishing",
      "costGems": 700000,
      "costDisplay": "700,000 Gems",
      "category": "Construct",
      "reason": "Do alongside T2 notice upgrades and early T2 Legendary Tributes.",
      "check": {
        "type": "statues_plat_gte",
        "index": 2,
        "value": 9
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide"
    },
    {
      "id": "code-w4-anotherworld",
      "tier": "Tier 5 (OB 60-65)",
      "minObelisk": 64,
      "maxObelisk": 70,
      "minWorld": 4,
      "category": "Codes",
      "isCodeUnlock": true,
      "code": "ANOTHERWORLDMAKEITSTOP",
      "title": "Redeem Code: ANOTHERWORLDMAKEITSTOP (40x Gifts)",
      "costGems": 0,
      "costDisplay": "Free (40x Gifts)",
      "reason": "Unlocks after building the World 4 Monument.",
      "check": {
        "type": "manual",
        "index": null,
        "value": 1
      },
      "sourceUrl": "https://shminer.miraheze.org/wiki/Codes",
      "order": 84
    }
  ],
  "skillTree": {
    "sourceUrl": "https://shminer.miraheze.org/wiki/Skill-Tree",
    "nodes": [
      {
        "index": 0,
        "id": "lucky-strikes",
        "name": "Lucky Strikes",
        "spCost": 1,
        "minObelisk": 4,
        "prereqs": [],
        "effect": "Pickaxe Crit Chance +5%; Pickaxe Crit Damage +15%",
        "tier": "B",
        "priorityRank": 40,
        "reason": "Root node."
      },
      {
        "index": 1,
        "id": "bigger-blasts",
        "name": "Bigger Blasts",
        "spCost": 1,
        "minObelisk": 4,
        "prereqs": [
          "lucky-strikes"
        ],
        "effect": "Bomb Damage +25%",
        "tier": "B",
        "priorityRank": 41,
        "reason": "Left branch root."
      },
      {
        "index": 2,
        "id": "ore-efficiency",
        "name": "Ore Efficiency",
        "spCost": 1,
        "minObelisk": 4,
        "prereqs": [
          "lucky-strikes"
        ],
        "effect": "Double Craft Chance +10%",
        "tier": "A",
        "priorityRank": 10,
        "reason": "Right branch root toward Easy Progressor & Gems."
      },
      {
        "index": 3,
        "id": "swing-harder",
        "name": "Swing Harder",
        "spCost": 1,
        "minObelisk": 4,
        "prereqs": [
          "bigger-blasts"
        ],
        "effect": "Pickaxe Damage +20%",
        "tier": "B",
        "priorityRank": 42,
        "reason": "Left branch prereq."
      },
      {
        "index": 4,
        "id": "ingot-intuition",
        "name": "Ingot Intuition",
        "spCost": 1,
        "minObelisk": 4,
        "prereqs": [
          "ore-efficiency"
        ],
        "effect": "Pickaxe Bar Cost -10",
        "tier": "A",
        "priorityRank": 11,
        "reason": "Prereq for Easy Progressor & Gems & Chests."
      },
      {
        "index": 5,
        "id": "all-round-bomber",
        "name": "All-Round Bomber",
        "spCost": 2,
        "minObelisk": 4,
        "prereqs": [
          "swing-harder"
        ],
        "effect": "Bomb Damage +40%; Bomb Recharge Speed +10%; Bomb Crit Chance +5%",
        "tier": "B",
        "priorityRank": 43,
        "reason": "Left branch prereq for PP Go Up."
      },
      {
        "index": 6,
        "id": "arsenal-advancement",
        "name": "Arsenal Advancement",
        "spCost": 3,
        "minObelisk": 4,
        "prereqs": [
          "swing-harder"
        ],
        "effect": "Bomb Capacity +10; Bomb Damage +10%; Free Bomb Chance +1%",
        "tier": "C",
        "priorityRank": 60,
        "reason": "Side node; skip early."
      },
      {
        "index": 7,
        "id": "easy-progressor",
        "name": "Easy Progressor",
        "spCost": 3,
        "minObelisk": 4,
        "prereqs": [
          "ingot-intuition"
        ],
        "effect": "Floor Clear Requirement -10%; Prestige Point Gain 1.2x; Ore Sell Price 1.2x",
        "tier": "S",
        "priorityRank": 2,
        "reason": "Top early priority (#2) for faster prestiges & floors."
      },
      {
        "index": 8,
        "id": "wait-my-crits-can-crit",
        "name": "Wait My Crits Can Crit?",
        "spCost": 2,
        "minObelisk": 4,
        "prereqs": [
          "ingot-intuition"
        ],
        "effect": "Pickaxe Super Crit Chance +10%",
        "tier": "A",
        "priorityRank": 12,
        "reason": "Prereq for Gems & Chests."
      },
      {
        "index": 9,
        "id": "pp-go-up",
        "name": "PP Go Up",
        "spCost": 2,
        "minObelisk": 4,
        "prereqs": [
          "all-round-bomber"
        ],
        "effect": "Prestige Point Gain +25%; Exp Gain +25%",
        "tier": "B",
        "priorityRank": 44,
        "reason": "Prereq for Chronokeeper."
      },
      {
        "index": 10,
        "id": "gems-and-chests",
        "name": "Gems & Chests",
        "spCost": 2,
        "minObelisk": 4,
        "prereqs": [
          "wait-my-crits-can-crit"
        ],
        "effect": "Freebie Pack Gives +1 Gem; +1% chance for a Relic Chest",
        "tier": "S",
        "priorityRank": 1,
        "reason": "Top early priority (#1) for gem income."
      },
      {
        "index": 11,
        "id": "super-damage",
        "name": "Super Damage",
        "spCost": 4,
        "minObelisk": 4,
        "prereqs": [
          "pp-go-up"
        ],
        "effect": "Pickaxe Damage +40%; Pickaxe Crit Damage +20%; Pickaxe Radius +15%",
        "tier": "C",
        "priorityRank": 55,
        "reason": "Side path; only needed if taking Mechanical Evolution."
      },
      {
        "index": 12,
        "id": "just-wait-faster",
        "name": "Just Wait Faster",
        "spCost": 4,
        "minObelisk": 4,
        "prereqs": [
          "gems-and-chests"
        ],
        "effect": "Freebie Pack Timer -60s",
        "tier": "S",
        "priorityRank": 3,
        "reason": "Top early priority (#3) for faster Freebies."
      },
      {
        "index": 13,
        "id": "hefty-hammers",
        "name": "Hefty Hammers",
        "spCost": 3,
        "minObelisk": 4,
        "prereqs": [
          "pp-go-up"
        ],
        "effect": "Triple Craft Chance",
        "tier": "B",
        "priorityRank": 45,
        "reason": "Prereq for Chronokeeper."
      },
      {
        "index": 14,
        "id": "relic-rampage",
        "name": "Relic Rampage",
        "spCost": 3,
        "minObelisk": 4,
        "prereqs": [
          "gems-and-chests"
        ],
        "effect": "+0.1% Pickaxe Damage Per Relic Chest Opened",
        "tier": "A",
        "priorityRank": 13,
        "reason": "Prereq for Gem Bomb."
      },
      {
        "index": 15,
        "id": "chronokeeper",
        "name": "Chronokeeper",
        "spCost": 5,
        "minObelisk": 4,
        "prereqs": [
          "hefty-hammers"
        ],
        "effect": "Offline Items And Relics Doubled; Banked Freebie Cap +1; Bomb Capacity +10",
        "tier": "S",
        "priorityRank": 4,
        "reason": "Top early priority (#4) for offline rewards & freebie cap."
      },
      {
        "index": 16,
        "id": "gem-bomb",
        "name": "Gem Bomb",
        "spCost": 5,
        "minObelisk": 4,
        "prereqs": [
          "relic-rampage"
        ],
        "effect": "Deals damage based on gems owned; 3% chance to give a gem",
        "tier": "S",
        "priorityRank": 7,
        "reason": "Major gem generation source (#7)."
      },
      {
        "index": 17,
        "id": "mechanical-evolution",
        "name": "Mechanical Evolution",
        "spCost": 7,
        "minObelisk": 4,
        "prereqs": [
          "super-damage"
        ],
        "effect": "Drone Suit Upgrade Cap +3",
        "tier": "B",
        "priorityRank": 46,
        "reason": "Mid-game drone cap boost."
      },
      {
        "index": 18,
        "id": "treasure-hunter",
        "name": "Treasure Hunter",
        "spCost": 7,
        "minObelisk": 4,
        "prereqs": [
          "just-wait-faster"
        ],
        "effect": "Freebie Pack Relic Chest Chance +1%; Freebie Relic Chance Per 250 Relics Opened +1%",
        "tier": "S",
        "priorityRank": 9,
        "reason": "Main source of Relic Chests (#9)."
      },
      {
        "index": 19,
        "id": "demolition-expert",
        "name": "Demolition Expert",
        "spCost": 5,
        "minObelisk": 4,
        "prereqs": [
          "chronokeeper",
          "mechanical-evolution"
        ],
        "effect": "+0.5% Bomb Crit Damage per Bomb Crit Chance; +20% Bomb Super Crit Chance; +3% Free Bomb Chance",
        "tier": "A",
        "priorityRank": 14,
        "reason": "Prereq for Auto-Bomber."
      },
      {
        "index": 20,
        "id": "wait-my-super-crits-can-crit",
        "name": "Wait My Super Crits Can Crit?",
        "spCost": 5,
        "minObelisk": 4,
        "prereqs": [
          "gem-bomb",
          "treasure-hunter"
        ],
        "effect": "Pickaxe Ultra Crit Chance +20%",
        "tier": "A",
        "priorityRank": 15,
        "reason": "Prereq for Stonks branch."
      },
      {
        "index": 21,
        "id": "auto-bomber",
        "name": "Auto-Bomber",
        "spCost": 10,
        "minObelisk": 4,
        "prereqs": [
          "demolition-expert"
        ],
        "effect": "Select any bomb to automatically fire every 1.25 seconds",
        "tier": "S",
        "priorityRank": 5,
        "reason": "Critical for overnight/offline play (#5)."
      },
      {
        "index": 22,
        "id": "perfect-gold",
        "name": "Perfect Gold",
        "spCost": 10,
        "minObelisk": 4,
        "prereqs": [
          "wait-my-super-crits-can-crit"
        ],
        "effect": "Golden Floor Ore Multiplier +2x",
        "tier": "A",
        "priorityRank": 16,
        "reason": "Prereq for Stonks branch."
      },
      {
        "index": 23,
        "id": "flamboyant-bombs",
        "name": "Flamboyant Bombs",
        "spCost": 12,
        "minObelisk": 4,
        "prereqs": [
          "auto-bomber"
        ],
        "effect": "+150% Bomb Damage; +10% Bomb Ultra Crit Chance; +5 Bomb Capacity",
        "tier": "A",
        "priorityRank": 17,
        "reason": "Prereq for Free? That's A Great Price!"
      },
      {
        "index": 24,
        "id": "more-ore-more-problems",
        "name": "More Ore More Problems",
        "spCost": 12,
        "minObelisk": 4,
        "prereqs": [
          "perfect-gold"
        ],
        "effect": "+2 Ores Appear Per Screen; -10% Bar Craft Costs",
        "tier": "A",
        "priorityRank": 18,
        "reason": "Prereq for Stonks branch."
      },
      {
        "index": 25,
        "id": "free-thats-a-great-price",
        "name": "Free? That's A Great Price!",
        "spCost": 12,
        "minObelisk": 4,
        "prereqs": [
          "flamboyant-bombs"
        ],
        "effect": "-60s Freebie Pack Timer; +2% Freebie Relic Chance; 5% for Freebie timer to instantly refresh after looting",
        "tier": "S",
        "priorityRank": 6,
        "reason": "Top early priority (#6) for Freebie gem income."
      },
      {
        "index": 26,
        "id": "wait-my-ultra-crits-can-crit",
        "name": "Wait My Ultra Crits Can Crit?",
        "spCost": 12,
        "minObelisk": 4,
        "prereqs": [
          "more-ore-more-problems"
        ],
        "effect": "+200% Pickaxe Damage; +10% Pickaxe Omega Crit Chance",
        "tier": "A",
        "priorityRank": 19,
        "reason": "Prereq for Stonks branch."
      },
      {
        "index": 27,
        "id": "do-these-upgrades-ever-end",
        "name": "Do These Upgrades Ever End",
        "spCost": 18,
        "minObelisk": 4,
        "prereqs": [
          "free-thats-a-great-price"
        ],
        "effect": "+1 Cap to all Artifacts Upgrades; +1 Cap to all Workshop Upgrades",
        "tier": "A",
        "priorityRank": 20,
        "reason": "Strong mid-game cap boost."
      },
      {
        "index": 28,
        "id": "optical-phenomenon",
        "name": "Optical Phenomenon",
        "spCost": 18,
        "minObelisk": 4,
        "prereqs": [
          "wait-my-ultra-crits-can-crit"
        ],
        "effect": "+1% Rainbow Floor Chance (Gives 50x Ores)",
        "tier": "A",
        "priorityRank": 21,
        "reason": "Prereq for Stonks."
      },
      {
        "index": 29,
        "id": "have-you-tried-getting-luckier",
        "name": "Have You Tried Getting Luckier?",
        "spCost": 22,
        "minObelisk": 17,
        "prereqs": [
          "do-these-upgrades-ever-end"
        ],
        "effect": "All Pets level up chance +15%; Chest Meter Fill Rate 15x",
        "tier": "A",
        "priorityRank": 22,
        "reason": "Great pet & chest scaling at OB17."
      },
      {
        "index": 30,
        "id": "stonks",
        "name": "Stonks",
        "spCost": 22,
        "minObelisk": 17,
        "prereqs": [
          "optical-phenomenon"
        ],
        "effect": "1% for +200 Gems from freebie; 1% for +20 Items from freebie; 1% for +10 Relics from freebie",
        "tier": "S",
        "priorityRank": 8,
        "reason": "Massive gem/item/relic jackpot (#8)."
      },
      {
        "index": 31,
        "id": "gasoline-guzzler",
        "name": "Gasoline Guzzler",
        "spCost": 25,
        "minObelisk": 18,
        "prereqs": [
          "have-you-tried-getting-luckier"
        ],
        "effect": "Fuel Duration +20%; Coal Production -10s; Coal Capacity +25%",
        "tier": "S",
        "priorityRank": 23,
        "reason": "Required for sustained drone fueling (OB18)."
      },
      {
        "index": 32,
        "id": "i-have-wares-if-you-have-coin",
        "name": "I Have Wares, If You Have Coin",
        "spCost": 25,
        "minObelisk": 18,
        "prereqs": [
          "stonks"
        ],
        "effect": "Ore Sell Price 2.00x; Golden Floor Multiplier +20%",
        "tier": "A",
        "priorityRank": 24,
        "reason": "Prereq for Saving For A Rainy Day."
      },
      {
        "index": 33,
        "id": "yall-got-any-more-of-them-veins",
        "name": "Y'all Got Any More Of Them Veins?",
        "spCost": 28,
        "minObelisk": 19,
        "prereqs": [
          "gasoline-guzzler"
        ],
        "effect": "Unlocks the Veinmorpher Bomb - Can turn ores into veins; veins into golden veins",
        "tier": "S",
        "priorityRank": 25,
        "reason": "Essential for Construct & Stargazing veins."
      },
      {
        "index": 34,
        "id": "saving-for-a-rainy-day",
        "name": "Saving For A Rainy Day",
        "spCost": 28,
        "minObelisk": 19,
        "prereqs": [
          "i-have-wares-if-you-have-coin"
        ],
        "effect": "Banked Freebie Cap +2; Banked Lootbug Cap +2; Lootbug Gem cost -1",
        "tier": "S",
        "priorityRank": 26,
        "reason": "Cuts Lootbug gem cost and boosts banked caps."
      },
      {
        "index": 35,
        "id": "whos-asking-for-all-these-bars",
        "name": "Who's Asking For All These Bars?",
        "spCost": 32,
        "minObelisk": 20,
        "prereqs": [
          "yall-got-any-more-of-them-veins"
        ],
        "effect": "Contract Points Earned +2; Triple Contract Point Chance +8%; +1 Contract Upgrade Refund per Prestige",
        "tier": "A",
        "priorityRank": 27,
        "reason": "Prereq for Tons Of Damage."
      },
      {
        "index": 36,
        "id": "im-running-out-of-creative-names",
        "name": "I'm Running Out Of Creative Names",
        "spCost": 32,
        "minObelisk": 20,
        "prereqs": [
          "saving-for-a-rainy-day"
        ],
        "effect": "Rainbow Floor Chance +1%; 10x Craft Chance",
        "tier": "A",
        "priorityRank": 28,
        "reason": "Prereq for Ctrl+F 'Stars'."
      },
      {
        "index": 37,
        "id": "tons-of-damage",
        "name": "Tons Of Damage",
        "spCost": 36,
        "minObelisk": 23,
        "prereqs": [
          "whos-asking-for-all-these-bars"
        ],
        "effect": "Pickaxe Damage x2.00; Pickaxe Ultra Crit Chance +15%; Experience Gain +100%",
        "tier": "S",
        "priorityRank": 29,
        "reason": "Prereq for Polychrome Cards."
      },
      {
        "index": 38,
        "id": "ctrl-f-stars",
        "name": "Ctrl+F 'Stars'",
        "spCost": 36,
        "minObelisk": 23,
        "prereqs": [
          "im-running-out-of-creative-names"
        ],
        "effect": "Unlocks ability to follow Stars; Star Supernova Multi +20%; Super Star Supernova Multi +20%",
        "tier": "S",
        "priorityRank": 30,
        "reason": "Automates Star following every 30m."
      },
      {
        "index": 39,
        "id": "this-is-gonna-take-a-while",
        "name": "This Is Gonna Take A While..",
        "spCost": 40,
        "minObelisk": 26,
        "prereqs": [
          "tons-of-damage"
        ],
        "effect": "Unlocks the ability to earn Polychrome Cards",
        "tier": "S",
        "priorityRank": 31,
        "reason": "Mandatory for Plat Strat."
      },
      {
        "index": 40,
        "id": "threes-a-crowd",
        "name": "Three's A Crowd",
        "spCost": 40,
        "minObelisk": 26,
        "prereqs": [
          "ctrl-f-stars"
        ],
        "effect": "+1 Drone",
        "tier": "S",
        "priorityRank": 32,
        "reason": "3rd Drone slot (required for Plat Strat)."
      },
      {
        "index": 41,
        "id": "polychrome-power",
        "name": "Polychrome Power",
        "spCost": 50,
        "minObelisk": 26,
        "prereqs": [
          "this-is-gonna-take-a-while"
        ],
        "effect": "Pickaxe Damage per Poly Card +0.03x; Ore Sell Price per Poly Card +0.03x; Exp Gain per Poly Card +0.03x",
        "tier": "S",
        "priorityRank": 33,
        "reason": "Buy right after Plat Strat."
      },
      {
        "index": 42,
        "id": "fishing-with-friends",
        "name": "Fishing With Friends",
        "spCost": [
          40,
          50,
          63
        ],
        "minObelisk": 37,
        "prereqs": [
          "gasoline-guzzler"
        ],
        "effect": "Fishing Drones +5; Fishing Drone Power Multi +10%; Fish Multiplier +3%",
        "tier": "A",
        "priorityRank": 34,
        "reason": "Take if Poseidon Idol is maxed ('Slow' Dock 4 method)."
      },
      {
        "index": 43,
        "id": "friendship-ended-with-tier-1-items",
        "name": "Friendship Ended With Tier 1 Items",
        "spCost": [
          50,
          63,
          78
        ],
        "minObelisk": 37,
        "prereqs": [
          "fishing-with-friends"
        ],
        "effect": "Tier 2 Items From Expert Notices +2; Item Duration +15%; Notice Fish Req -10%",
        "tier": "A",
        "priorityRank": 36,
        "reason": "Strong Fishing T2 & Item boost."
      },
      {
        "index": 44,
        "id": "lets-pick-up-the-pace",
        "name": "Let's Pick Up The Pace",
        "spCost": [
          40,
          50,
          63
        ],
        "minObelisk": 37,
        "prereqs": [
          "i-have-wares-if-you-have-coin"
        ],
        "effect": "Fishing Tick Speed -2s; Fishing Double Tick Chance +2%; Fishing Triple Tick Chance +1%",
        "tier": "A",
        "priorityRank": 37,
        "reason": "Prereq for With This Fish."
      },
      {
        "index": 45,
        "id": "with-this-fish-i-summon-two-more-fish",
        "name": "With This Fish I Summon Two More Fish",
        "spCost": [
          50,
          63,
          78
        ],
        "minObelisk": 37,
        "prereqs": [
          "lets-pick-up-the-pace"
        ],
        "effect": "+1% Fish Multiplier Per Fish Card; +0.1% Shiny Fish Chance Per Fish Card",
        "tier": "A",
        "priorityRank": 35,
        "reason": "Take for 'Quick' Dock 4 method."
      },
      {
        "index": 46,
        "id": "block-bonker",
        "name": "Block Bonker",
        "spCost": 50,
        "minObelisk": 30,
        "prereqs": [
          "tons-of-damage"
        ],
        "effect": "Damage per Highest Stage +1%; Max Stamina per Highest Stage +1%; Speed Mod Gain +15 (cap Stage 100)",
        "tier": "S",
        "priorityRank": 38,
        "reason": "#1 Arch gem/skill priority post-Plat."
      },
      {
        "index": 47,
        "id": "avada-keda",
        "name": "Avada Keda-'",
        "spCost": 50,
        "minObelisk": 30,
        "prereqs": [
          "ctrl-f-stars"
        ],
        "effect": "Ability Duration +5s; Ability Cooldown -10s; Ability Instacharge Chance +3%",
        "tier": "A",
        "priorityRank": 39,
        "reason": "Buy after Arch Gem Upgrades."
      },
      {
        "index": 48,
        "id": "please-sir-dont-make-me-prestige-again",
        "name": "Please Sir Don't Make Me Prestige Again",
        "spCost": [
          65,
          81,
          102
        ],
        "minObelisk": 43,
        "prereqs": [
          "polychrome-power"
        ],
        "effect": "Contract Upgrade Refunds per Prestige +1; 10x Contract Point Chance +0.25%",
        "tier": "A",
        "priorityRank": 47,
        "reason": "Unlocks Contract re-spec in W3."
      },
      {
        "index": 49,
        "id": "insane-in-the-vein-gain",
        "name": "Insane In The Vein Gain",
        "spCost": [
          70,
          88,
          109
        ],
        "minObelisk": 44,
        "prereqs": [
          "leprechauns-legacy"
        ],
        "effect": "Vein Polychrome Card Bonus +1x; Rainbow Vein Multi +6%",
        "tier": "B",
        "priorityRank": 50,
        "reason": "Prereq for Flaming Veins."
      },
      {
        "index": 50,
        "id": "ctrl-c-ctrl-v-stars",
        "name": "Ctrl+C Ctrl+V Stars",
        "spCost": [
          75,
          94,
          117
        ],
        "minObelisk": 45,
        "prereqs": [
          "insane-in-the-vein-gain"
        ],
        "effect": "Orion Star Cap +2; Star Supernova Multi +6%; Super Star 10x Chance +1%",
        "tier": "B",
        "priorityRank": 52,
        "reason": "Late W3 star boost."
      },
      {
        "index": 51,
        "id": "motley-school",
        "name": "Motley School",
        "spCost": [
          100,
          125,
          156
        ],
        "minObelisk": 50,
        "prereqs": [
          "friendship-ended-with-tier-1-items"
        ],
        "effect": "Fishing Rod Power Multi +10%; Abyss Dock Tick Req -2; Tier 2 Dock Tick Req -1; Fishing Drones +5",
        "tier": "A",
        "priorityRank": 48,
        "reason": "Strong T2 Fishing boost."
      },
      {
        "index": 52,
        "id": "completionist-gatekeeper",
        "name": "Completionist Gatekeeper",
        "spCost": [
          100,
          125,
          156
        ],
        "minObelisk": 50,
        "prereqs": [
          "with-this-fish-i-summon-two-more-fish"
        ],
        "effect": "Per Legendary Fish Found: Tier 2 Dock Power +3%; Fishing Drone Power Multi +2%; Super Shiny Fish Chance +1%",
        "tier": "A",
        "priorityRank": 49,
        "reason": "Strong T2 Fishing boost."
      },
      {
        "index": 53,
        "id": "flaming-veins",
        "name": "Flaming Veins",
        "spCost": 500,
        "minObelisk": 60,
        "prereqs": [
          "insane-in-the-vein-gain"
        ],
        "effect": "Unlocks Infernal Veins",
        "tier": "S",
        "priorityRank": 53,
        "reason": "Buy ASAP at OB60 (needed for W4 Monument)."
      },
      {
        "index": 54,
        "id": "astral-forge",
        "name": "Astral Forge",
        "spCost": 500,
        "minObelisk": 60,
        "prereqs": [
          "ctrl-c-ctrl-v-stars"
        ],
        "effect": "Unlocks Infernal Stars",
        "tier": "S",
        "priorityRank": 54,
        "reason": "Buy ASAP at OB60 (needed for Black Hole)."
      },
      {
        "index": 55,
        "id": "leprechauns-legacy",
        "name": "Leprechaun's Legacy",
        "spCost": 45,
        "minObelisk": 26,
        "prereqs": [
          "polychrome-power"
        ],
        "effect": "x1.10 All Stars Multi; x1.10 Vein Income Multi; x1.10 Golden Floor Multi; x1.10 Bomb Recharge Rate",
        "tier": "B",
        "priorityRank": 51,
        "reason": "Gateway to OB60+ nodes."
      },
      {
        "index": 56,
        "id": "anyone-up-lootin-they-bugs",
        "name": "Anyone Up Lootin' They Bugs",
        "spCost": [
          225,
          281,
          352
        ],
        "minObelisk": 60,
        "prereqs": [
          "leprechauns-legacy"
        ],
        "effect": "Banked Lootbug Cap +3 per level; Lootbug Loot Multi +4% per level",
        "tier": "B",
        "priorityRank": 56,
        "reason": "Lootbug scaling."
      },
      {
        "index": 57,
        "id": "call-of-the-void",
        "name": "Call Of The Void",
        "spCost": [
          250,
          313,
          391
        ],
        "minObelisk": 60,
        "prereqs": [
          "anyone-up-lootin-they-bugs"
        ],
        "effect": "Void Portal Multi +5% per level; Void Drone Grade Cap +4 per level",
        "tier": "B",
        "priorityRank": 57,
        "reason": "Void Drone scaling."
      },
      {
        "index": 58,
        "id": "pond-yield",
        "name": "Pond Yield",
        "spCost": 750,
        "minObelisk": 60,
        "prereqs": [
          "call-of-the-void"
        ],
        "effect": "Golden Frog Multiplier +0.001x per Golden Frog Caught",
        "tier": "B",
        "priorityRank": 58,
        "reason": "Prereq for Astral Forge."
      },
      {
        "index": 59,
        "id": "frog-frenzy",
        "name": "Frog Frenzy",
        "spCost": [
          750,
          938,
          1172
        ],
        "minObelisk": 62,
        "prereqs": [
          "call-of-the-void"
        ],
        "effect": "Frogger Drone Grade Cap +2; Triple Lootfrog Chance +1%; Frog Capacity +1",
        "tier": "B",
        "priorityRank": 59,
        "reason": "Frogger scaling."
      },
      {
        "index": 60,
        "id": "idle-obelisk-mincer",
        "name": "Idle Obelisk Mincer",
        "spCost": 2000,
        "minObelisk": 64,
        "prereqs": [
          "pond-yield"
        ],
        "effect": "Pickaxe Damage 2.50x; Scorpio Star Cap +5; Contract Upgrade Cap +2; Workshop Upgrade Cap +1",
        "tier": "S",
        "priorityRank": 61,
        "reason": "Required for D20 Cherry Bomb transition."
      },
      {
        "index": 61,
        "id": "why-are-there-stars-in-my-mining-game",
        "name": "Why Are There Stars In My Mining Game",
        "spCost": [
          950,
          1188,
          1484
        ],
        "minObelisk": 64,
        "prereqs": [
          "pond-yield"
        ],
        "effect": "Novagiant Combo Multi +5%; Star Supergiant Chance +1%; Capricorn Cap +3; Gemini Cap +2",
        "tier": "B",
        "priorityRank": 62,
        "reason": "Late star scaling."
      },
      {
        "index": 62,
        "id": "i-buried-it-here",
        "name": "I Buried It Here (55.251920, -6.483423)",
        "spCost": [
          950,
          1188,
          1484
        ],
        "minObelisk": 64,
        "prereqs": [
          "why-are-there-stars-in-my-mining-game"
        ],
        "effect": "Golden Void Portal Chance +2%; Galactic Floor Chance +2%; Golden Ore Chance +1%; Chain Drone Cap +5",
        "tier": "B",
        "priorityRank": 63,
        "reason": "W4 ore & portal scaling."
      },
      {
        "index": 63,
        "id": "take-it-back-now-yall",
        "name": "Take it back now y'all",
        "spCost": 65,
        "minObelisk": 30,
        "prereqs": [
          "avada-keda"
        ],
        "effect": "Unlocks the Auto-Prestige system (online only)",
        "tier": "C",
        "priorityRank": 64,
        "reason": "QoL automation."
      },
      {
        "index": 64,
        "id": "portal-schmortal",
        "name": "Portal Schmortal",
        "spCost": 12345,
        "minObelisk": 70,
        "prereqs": [
          "astral-forge"
        ],
        "effect": "Galactic Portal Chance +1%; Void Portal Chance +5%; Void Drone Grade Cap +20",
        "tier": "B",
        "priorityRank": 65,
        "reason": "OB70+ portal node."
      },
      {
        "index": 65,
        "id": "mess-with-the-bull",
        "name": "Mess With The Bull",
        "spCost": 23456,
        "minObelisk": 70,
        "prereqs": [
          "idle-obelisk-mincer"
        ],
        "effect": "Minotaur Drone Grade Cap +3; Galactic Portal Multi +10%; Prismatic Floor Chance +3%",
        "tier": "B",
        "priorityRank": 66,
        "reason": "OB70+ Minotaur node."
      },
      {
        "index": 66,
        "id": "straight-outta-yanille",
        "name": "Straight Outta Yanille",
        "spCost": 34567,
        "minObelisk": 71,
        "prereqs": [
          "i-buried-it-here"
        ],
        "effect": "Arcanist Mana Regen +10%; Essence Shiny Chance +1%; Essence Brittle Chance +1%",
        "tier": "B",
        "priorityRank": 67,
        "reason": "OB71+ Arcanist node."
      },
      {
        "index": 67,
        "id": "fronks",
        "name": "Fronks",
        "spCost": 99999,
        "minObelisk": 72,
        "prereqs": [
          "straight-outta-yanille"
        ],
        "effect": "Massive Lootfrog Chance +2%",
        "tier": "C",
        "priorityRank": 69,
        "reason": "OB72+ endgame node."
      },
      {
        "index": 68,
        "id": "ctrl-s-stars",
        "name": "Ctrl+S Stars",
        "spCost": 100,
        "minObelisk": 55,
        "prereqs": [
          "leprechauns-legacy"
        ],
        "effect": "Unlocks Wish for a Star (lock a Star floor location)",
        "tier": "S",
        "priorityRank": 55,
        "reason": "Essential for W4 Floor 115 Eridanus wish-lock."
      },
      {
        "index": 69,
        "id": "look-mom-no-hands",
        "name": "Look Mom, No Hands!",
        "spCost": 44444,
        "minObelisk": 72,
        "prereqs": [
          "straight-outta-yanille"
        ],
        "effect": "Unlocks Spell Auto-Casting! (Online only; v2.2.23)",
        "tier": "B",
        "priorityRank": 68,
        "reason": "OB72+ Arcanist QoL."
      }
    ],
    "recommendedOrder": [
      "gems-and-chests",
      "easy-progressor",
      "just-wait-faster",
      "chronokeeper",
      "auto-bomber",
      "free-thats-a-great-price",
      "gem-bomb",
      "stonks",
      "treasure-hunter",
      "gasoline-guzzler",
      "yall-got-any-more-of-them-veins",
      "saving-for-a-rainy-day",
      "tons-of-damage",
      "ctrl-f-stars",
      "this-is-gonna-take-a-while",
      "threes-a-crowd",
      "polychrome-power",
      "block-bonker",
      "avada-keda",
      "fishing-with-friends",
      "with-this-fish-i-summon-two-more-fish",
      "flaming-veins",
      "astral-forge",
      "ctrl-s-stars",
      "idle-obelisk-mincer"
    ],
    "recommendedSteps": [
      {
        "id": "gems-and-chests",
        "targetLevel": 1,
        "note": "First skill: unlocks Gem & Chest progression."
      },
      {
        "id": "easy-progressor",
        "targetLevel": 1,
        "note": "Early progression boost."
      },
      {
        "id": "just-wait-faster",
        "targetLevel": 1,
        "note": "Game speed multiplier."
      },
      {
        "id": "chronokeeper",
        "targetLevel": 1,
        "note": "Offline/speed utility."
      },
      {
        "id": "auto-bomber",
        "targetLevel": 1,
        "note": "Automates bomb firing."
      },
      {
        "id": "free-thats-a-great-price",
        "targetLevel": 1,
        "note": "Improves Freebie value."
      },
      {
        "id": "gem-bomb",
        "targetLevel": 1,
        "note": "Unlocks Gem Bomb (primary gem income later)."
      },
      {
        "id": "stonks",
        "targetLevel": 1,
        "note": "Ore sell price / economy."
      },
      {
        "id": "treasure-hunter",
        "targetLevel": 1,
        "note": "Chest / relic value."
      },
      {
        "id": "gasoline-guzzler",
        "targetLevel": 1,
        "note": "Drone fuel efficiency."
      },
      {
        "id": "yall-got-any-more-of-them-veins",
        "targetLevel": 1,
        "note": "Vein spawn & income."
      },
      {
        "id": "saving-for-a-rainy-day",
        "targetLevel": 1,
        "note": "Banked / saving utility."
      },
      {
        "id": "tons-of-damage",
        "targetLevel": 1,
        "note": "Pickaxe/bomb damage."
      },
      {
        "id": "ctrl-f-stars",
        "targetLevel": 1,
        "note": "Stargazing efficiency."
      },
      {
        "id": "this-is-gonna-take-a-while",
        "targetLevel": 1,
        "note": "Polychrome card progress."
      },
      {
        "id": "threes-a-crowd",
        "targetLevel": 1,
        "note": "Third active drone slot."
      },
      {
        "id": "polychrome-power",
        "targetLevel": 1,
        "note": "Pre/Post Plat: +0.03x Pickaxe Dmg, Ore Sell Price & XP per Poly card."
      },
      {
        "id": "leprechauns-legacy",
        "targetLevel": 1,
        "note": "OB37–42 Gem Sprint: 1.10x All Star, Vein Income, Golden Floor & Bomb Recharge."
      },
      {
        "id": "block-bonker",
        "targetLevel": 1,
        "note": "Priority during Lv55 Archaeology Dionysus grind."
      },
      {
        "id": "lets-pick-up-the-pace",
        "targetLevel": 1,
        "note": "Fishing Step 1: Unlock Lv 1 only."
      },
      {
        "id": "with-this-fish-i-summon-two-more-fish",
        "targetLevel": 3,
        "note": "Fishing Step 2: Max Lv 1–3."
      },
      {
        "id": "lets-pick-up-the-pace",
        "targetLevel": 3,
        "note": "Fishing Step 3: Finish Lv 2–3."
      },
      {
        "id": "fishing-with-friends",
        "targetLevel": 1,
        "note": "Fishing Step 4: Unlock Lv 1 only."
      },
      {
        "id": "friendship-ended-with-tier-1-items",
        "targetLevel": 1,
        "note": "Fishing Step 5: Unlock Lv 1 only."
      },
      {
        "id": "fishing-with-friends",
        "targetLevel": 3,
        "note": "Fishing Step 6: Finish Lv 2–3."
      },
      {
        "id": "motley-school",
        "targetLevel": 2,
        "note": "Fishing Step 7: Unlock Lv 1–2 (~200k gems → Notice Stimulus → Remove W3 Debuff → T1 Docks)."
      },
      {
        "id": "friendship-ended-with-tier-1-items",
        "targetLevel": 3,
        "note": "Fishing Step 8: Finish Lv 2–3 after T1 Docks."
      },
      {
        "id": "motley-school",
        "targetLevel": 3,
        "note": "Fishing Step 9: Finish Lv 3."
      },
      {
        "id": "completionist-gatekeeper",
        "targetLevel": 3,
        "note": "Fishing Step 10: Max Lv 1–3."
      },
      {
        "id": "flaming-veins",
        "targetLevel": 1,
        "note": "Post-Fishing W3+ vein scaling."
      },
      {
        "id": "astral-forge",
        "targetLevel": 1,
        "note": "Stargazing / W3+ scaling."
      },
      {
        "id": "ctrl-s-stars",
        "targetLevel": 1,
        "note": "Stargazing cap/efficiency."
      },
      {
        "id": "idle-obelisk-mincer",
        "targetLevel": 1,
        "note": "Late-game damage scaling."
      },
      {
        "id": "avada-keda",
        "targetLevel": 1,
        "note": "Optional later: skip during Lv55–60 Arch push to save SP for Fishing."
      }
    ]
  },
  "stargazing": {
    "sourceUrl": "https://shminer.miraheze.org/wiki/Stargazing",
    "unlockObelisk": 23,
    "stars": [
      {
        "index": 0,
        "id": "aries",
        "name": "Aries",
        "floors": {
          "A": 19,
          "B": 8,
          "C": 12,
          "D": 26,
          "E": 22
        },
        "unlockCost": 1,
        "baseCap": 20,
        "costBase": 150,
        "costGrowth": 1.25,
        "costTable": "Standard exp 1.25x, round",
        "effectPerLevel": "Vein Spawn Rate +3%, Golden Vein Chance +1%",
        "economyWeight": 6,
        "progressionWeight": 8,
        "milestoneNote": "1st fixed star.",
        "targetLevel": 20
      },
      {
        "index": 1,
        "id": "taurus",
        "name": "Taurus",
        "floors": {
          "A": 9,
          "B": 6,
          "C": 27,
          "D": 36,
          "E": 3
        },
        "unlockCost": 500,
        "baseCap": 20,
        "costBase": 150,
        "costGrowth": 1.25,
        "costTable": "Standard exp 1.25x, round",
        "effectPerLevel": "Pickaxe Damage +12%, Auto catch Stars +2%",
        "economyWeight": 9,
        "progressionWeight": 9,
        "milestoneNote": "2nd fixed star; priority for Auto-catch.",
        "targetLevel": 20
      },
      {
        "index": 2,
        "id": "gemini",
        "name": "Gemini",
        "floors": {
          "A": 29,
          "B": 40,
          "C": 18,
          "D": 60,
          "E": 9
        },
        "unlockCost": 750,
        "baseCap": 20,
        "costBase": 150,
        "costGrowth": 1.25,
        "costTable": "Lv 29=352b; Lv 35=30t & scaling=1.3",
        "effectPerLevel": "Golden Floor Multi 1.02x, Star Spawn Rate +2%",
        "economyWeight": 10,
        "progressionWeight": 9,
        "milestoneNote": "3rd fixed star; priority for Star Spawn Rate.",
        "targetLevel": 20
      },
      {
        "index": 3,
        "id": "cancer",
        "name": "Cancer",
        "floors": {
          "A": 39,
          "B": 28,
          "C": 4,
          "D": 47,
          "E": 41
        },
        "unlockCost": 1000,
        "baseCap": 20,
        "costBase": 300,
        "costGrowth": 1.25,
        "costTable": "Standard exp 1.25x, round",
        "effectPerLevel": "Double Contract Point Chance +1%, Contract Upgrade Cost -1%",
        "economyWeight": 7,
        "progressionWeight": 7,
        "milestoneNote": "Random 4th-11th; indirect star gain via contracts.",
        "targetLevel": 20
      },
      {
        "index": 4,
        "id": "leo",
        "name": "Leo",
        "floors": {
          "A": 43,
          "B": 58,
          "C": 5,
          "D": 13,
          "E": 26
        },
        "unlockCost": 1250,
        "baseCap": 3,
        "costBase": 10000,
        "costGrowth": 3.0,
        "costTable": "Exp 3.00x, round",
        "effectPerLevel": "Workshop Cap +1, Triple Super Star Chance +4%",
        "economyWeight": 8,
        "progressionWeight": 8,
        "milestoneNote": "Random 4th-11th; Workshop cap & Super Stars.",
        "targetLevel": 3
      },
      {
        "index": 5,
        "id": "virgo",
        "name": "Virgo",
        "floors": {
          "A": 17,
          "B": 23,
          "C": 58,
          "D": 41,
          "E": 12
        },
        "unlockCost": 1500,
        "baseCap": 25,
        "costBase": 300,
        "costGrowth": 1.25,
        "costTable": "Lv 31=500t & scaling=1.3",
        "effectPerLevel": "Bomb Recharge Rate +1%, Super Star Spawn Rate +1%",
        "economyWeight": 9,
        "progressionWeight": 9,
        "milestoneNote": "Priority for Super Stars & Bomb Recharge.",
        "targetLevel": 25
      },
      {
        "index": 6,
        "id": "libra",
        "name": "Libra",
        "floors": {
          "A": 42,
          "B": 13,
          "C": 39,
          "D": 4,
          "E": 17
        },
        "unlockCost": 1750,
        "baseCap": 20,
        "costBase": 300,
        "costGrowth": 1.25,
        "costTable": "Standard exp 1.25x, round",
        "effectPerLevel": "Prestige Points Gain +5%, Triple Lootbug Chance +1%",
        "economyWeight": 8,
        "progressionWeight": 7,
        "milestoneNote": "Indirect gem gain via Triple Lootbug.",
        "targetLevel": 20
      },
      {
        "index": 7,
        "id": "scorpio",
        "name": "Scorpio",
        "floors": {
          "A": 27,
          "B": 59,
          "C": 44,
          "D": 21,
          "E": 36
        },
        "unlockCost": 2000,
        "baseCap": 50,
        "costBase": 150,
        "costGrowth": 1.15,
        "costTable": "Lv 53=3.48b & scaling=1.18; Lv 109=36.8t; Lv 114=84.3t",
        "effectPerLevel": "Pickaxe Damage +15%, All Star Multi +0.5%",
        "economyWeight": 9,
        "progressionWeight": 10,
        "milestoneNote": "Main early W2/W3 All Star Multi source.",
        "targetLevel": 50
      },
      {
        "index": 8,
        "id": "sagittarius",
        "name": "Sagittarius",
        "floors": {
          "A": 59,
          "B": 17,
          "C": 21,
          "D": 7,
          "E": 46
        },
        "unlockCost": 2250,
        "baseCap": 15,
        "costBase": 500,
        "costGrowth": 1.25,
        "costTable": "Standard exp 1.25x, round",
        "effectPerLevel": "Lootbug Spawn Rate +2%, Triple Star Chance +1%",
        "economyWeight": 8,
        "progressionWeight": 7,
        "milestoneNote": "Boosts Lootbug & Triple Star.",
        "targetLevel": 15
      },
      {
        "index": 9,
        "id": "capricorn",
        "name": "Capricorn",
        "floors": {
          "A": 2,
          "B": 30,
          "C": 57,
          "D": 54,
          "E": 5
        },
        "unlockCost": 2500,
        "baseCap": 20,
        "costBase": 300,
        "costGrowth": 1.25,
        "costTable": "Lv 24=136m; Lv 34=59.9b & 1.18; Lv 44=313b; Lv 46=436b; Lv 47=515b",
        "effectPerLevel": "Experience Gain +15%, Item Duration +1%",
        "economyWeight": 6,
        "progressionWeight": 7,
        "milestoneNote": "Item Duration helps Starfruit/Ice Cream.",
        "targetLevel": 20
      },
      {
        "index": 10,
        "id": "aquarius",
        "name": "Aquarius",
        "floors": {
          "A": 12,
          "B": 51,
          "C": 34,
          "D": 17,
          "E": 29
        },
        "unlockCost": 2750,
        "baseCap": 10,
        "costBase": 3000,
        "costGrowth": 1.4,
        "costTable": "Exp 1.40x, round",
        "effectPerLevel": "Bar Craft Costs -1%, Golden Lootbug Chance +1%",
        "economyWeight": 7,
        "progressionWeight": 7,
        "milestoneNote": "Lv 10 required for Eros Idol.",
        "targetLevel": 10
      },
      {
        "index": 11,
        "id": "pisces",
        "name": "Pisces",
        "floors": {
          "A": 60,
          "B": 50,
          "C": 46,
          "D": 53,
          "E": 55
        },
        "unlockCost": 3000,
        "baseCap": 2,
        "costBase": 100000,
        "costGrowth": 1.69,
        "costTable": "Exp 1.69x, round",
        "effectPerLevel": "Pet Level Cap +1, Rainbow Floor Multi +10x",
        "economyWeight": 7,
        "progressionWeight": 9,
        "milestoneNote": "12th Star goal to unlock 10th pet (Leprechaun).",
        "targetLevel": 4
      },
      {
        "index": 12,
        "id": "ophiuchus",
        "name": "Ophiuchus",
        "floors": {
          "A": 48,
          "B": 45,
          "C": 52,
          "D": 56,
          "E": 64
        },
        "unlockCost": 3250,
        "baseCap": 2,
        "costBase": 125000,
        "costGrowth": 1.8,
        "costTable": "Lv 9=715m & scaling=1.25",
        "effectPerLevel": "Banked Freebie Cap +1, Banked Lootbug Cap +1",
        "economyWeight": 9,
        "progressionWeight": 8,
        "milestoneNote": "Direct banked gem/lootbug cap.",
        "targetLevel": 2
      },
      {
        "index": 13,
        "id": "orion",
        "name": "Orion",
        "floors": {
          "A": 65,
          "B": 67,
          "C": 69,
          "D": 73,
          "E": 75
        },
        "unlockCost": 3500,
        "baseCap": 20,
        "costBase": 125000,
        "costGrowth": 1.27,
        "costTable": "Lv 39=82.6b & scaling=1.3",
        "effectPerLevel": "100x Craft Chance +0.10%, Golden Ore Chance +0.25%",
        "economyWeight": 7,
        "progressionWeight": 8,
        "milestoneNote": "Unlock in W3; farm on F65/69.",
        "targetLevel": 20
      },
      {
        "index": 14,
        "id": "hercules",
        "name": "Hercules",
        "floors": {
          "A": 68,
          "B": 73,
          "C": 76,
          "D": 78,
          "E": 83
        },
        "unlockCost": 3750,
        "baseCap": 20,
        "costBase": 175000,
        "costGrowth": 1.29,
        "costTable": "Lv 36=374.36b & scaling=1.3",
        "effectPerLevel": "Star Supernova Chance +0.15%, Golden Ore Multi +8%",
        "economyWeight": 8,
        "progressionWeight": 9,
        "milestoneNote": "W3 Supernova priority.",
        "targetLevel": 20
      },
      {
        "index": 15,
        "id": "draco",
        "name": "Draco",
        "floors": {
          "A": 86,
          "B": 84,
          "C": 82,
          "D": 88,
          "E": 90
        },
        "unlockCost": 4000,
        "baseCap": 20,
        "costBase": 250000,
        "costGrowth": 1.3,
        "costTable": "Lv 26=66.2b; Lv 31=25t",
        "effectPerLevel": "Galactic Rainbow Chance +0.25%, Galactic Rainbow Multi +10%",
        "economyWeight": 6,
        "progressionWeight": 8,
        "milestoneNote": "W3 late-star.",
        "targetLevel": 20
      },
      {
        "index": 16,
        "id": "cetus",
        "name": "Cetus",
        "floors": {
          "A": 95,
          "B": 94,
          "C": 91,
          "D": 98,
          "E": 99
        },
        "unlockCost": 4250,
        "baseCap": 20,
        "costBase": 1025000,
        "costGrowth": 1.3,
        "costTable": "Lv 23=2.48b",
        "effectPerLevel": "Polychrome Ore Card Multi +0.15x, Fish Income Multi +2%",
        "economyWeight": 7,
        "progressionWeight": 8,
        "milestoneNote": "Polychrome Cetus unlocks Astraeus Idol.",
        "targetLevel": 20
      },
      {
        "index": 17,
        "id": "phoenix",
        "name": "Phoenix",
        "floors": {
          "A": 92,
          "B": 97,
          "C": 100,
          "D": 93,
          "E": 102
        },
        "unlockCost": 4500,
        "baseCap": 18,
        "costBase": 2025000,
        "costGrowth": 1.3,
        "costTable": "Exp 1.30x, round",
        "effectPerLevel": "Chain, Midas, Veinseeker, Starburst grade caps +1",
        "economyWeight": 8,
        "progressionWeight": 9,
        "milestoneNote": "W3 Starburst grade cap priority.",
        "targetLevel": 18
      },
      {
        "index": 18,
        "id": "eridanus",
        "name": "Eridanus",
        "floors": {
          "A": 105,
          "B": 106,
          "C": 110,
          "D": 113,
          "E": 115
        },
        "unlockCost": 4750,
        "baseCap": 20,
        "costBase": 500000000000,
        "costGrowth": 1.3,
        "costTable": "Lv 23=247t",
        "effectPerLevel": "All Floor Multi +2%, Stonks Multi +2%, Super Stonks Chance +0.10%",
        "economyWeight": 8,
        "progressionWeight": 9,
        "milestoneNote": "Wish-lock on Floor 115 in W4.",
        "targetLevel": 20
      },
      {
        "index": 19,
        "id": "lynx",
        "name": "Lynx",
        "floors": {
          "A": 121,
          "B": 125,
          "C": 127,
          "D": 129,
          "E": 131
        },
        "unlockCost": 1000000,
        "baseCap": 48,
        "costBase": 10000000000000,
        "costGrowth": 1.25,
        "costTable": "Exp 1.25x, round",
        "effectPerLevel": "Star Radiant Multi +1%, Infernal Card Bonus +0.25%",
        "economyWeight": 6,
        "progressionWeight": 8,
        "milestoneNote": "1m Gem unlock; W4 late.",
        "targetLevel": 48
      },
      {
        "index": 20,
        "id": "vulpecula",
        "name": "Vulpecula",
        "floors": {
          "A": 122,
          "B": 124,
          "C": 128,
          "D": 130,
          "E": 132
        },
        "unlockCost": 2000000,
        "baseCap": 38,
        "costBase": 16000000000000,
        "costGrowth": 1.25,
        "costTable": "Exp 1.25x, round",
        "effectPerLevel": "Galactic Portal Chance +0.25%, Galactic Portal Multi +1%",
        "economyWeight": 6,
        "progressionWeight": 8,
        "milestoneNote": "2m Gem unlock; W4 late.",
        "targetLevel": 38
      },
      {
        "index": 21,
        "id": "corvus",
        "name": "Corvus",
        "floors": {
          "A": 126,
          "B": 129,
          "C": 116,
          "D": 122,
          "E": 105
        },
        "unlockCost": 3000000,
        "baseCap": 48,
        "costBase": 65000000000000,
        "costGrowth": 1.25,
        "costTable": "Exp 1.25x, floor",
        "effectPerLevel": "Golden Portal Chance +0.75%, Mana Capacity +2",
        "economyWeight": 6,
        "progressionWeight": 8,
        "milestoneNote": "3m Gem unlock; Arcanist Mana.",
        "targetLevel": 48
      },
      {
        "index": 22,
        "id": "hydra",
        "name": "Hydra",
        "floors": {
          "A": 129,
          "B": 114,
          "C": 107,
          "D": 109,
          "E": 128
        },
        "unlockCost": 4000000,
        "baseCap": 48,
        "costBase": 125000000000000,
        "costGrowth": 1.25,
        "costTable": "Exp 1.25x, floor",
        "effectPerLevel": "All Portal Multi +0.75%, Arcanist Spell Power +0.25%",
        "economyWeight": 6,
        "progressionWeight": 8,
        "milestoneNote": "4m Gem unlock; Arcanist Spell Power.",
        "targetLevel": 48
      }
    ],
    "regularUpgrades": [
      {
        "index": 0,
        "id": "upgrade-telescope",
        "name": "Upgrade Telescope",
        "maxLevel": 23,
        "usesSuperStars": true,
        "priorityRank": 1,
        "costNote": "Base 1, 1.25x (SS at Lv 5, 9, 12)",
        "effect": "Unlocks ability to discover +1 Star",
        "avoidEarly": false,
        "reason": "Required to unlock new Stars.",
        "telescopeReq": 0,
        "superStarMilestones": [
          {
            "level": 5,
            "cost": 10
          },
          {
            "level": 9,
            "cost": 100
          },
          {
            "level": 12,
            "cost": 500
          }
        ],
        "costSpec": {
          "base": 1,
          "scale": 1.25,
          "overrideLevel": {
            "3": 5469,
            "5": 10,
            "6": 10680,
            "9": 100,
            "10": 26080,
            "12": 500,
            "13": 50930,
            "15": 1110000,
            "19": 25000000000000.0,
            "20": 2.5e+17,
            "21": 5e+17,
            "22": 1e+21,
            "23": 2.5e+23
          },
          "overrideScaling": {
            "15": 3.75
          },
          "overrideCostType": {
            "1": "Stone Vein",
            "2": "Magma Vein",
            "3": "Virtual Vein",
            "4": "Space Vein",
            "5": "Super Star",
            "6": "Atomic Vein",
            "7": "Cloud Vein",
            "8": "Beach Vein",
            "9": "Super Star",
            "10": "Valley Vein",
            "11": "Cloud Vein",
            "12": "Super Star",
            "13": "Valley Vein",
            "14": "Jurassic Vein",
            "15": "Roman Vein",
            "16": "Industrial Vein",
            "17": "Warfront Vein",
            "18": "Neon Vein",
            "19": "Wonderland Vein",
            "20": "Enchanted Vein",
            "21": "Candyland Vein",
            "22": "Candyland Vein",
            "23": "Enchanted Vein"
          }
        }
      },
      {
        "index": 1,
        "id": "auto-catch-stars",
        "name": "Auto-catch Stars",
        "maxLevel": 15,
        "usesSuperStars": true,
        "priorityRank": 2,
        "costNote": "Base 5,500, 1.25x (SS at Lv 5, 10, 15)",
        "effect": "Auto-catch chance +3%",
        "avoidEarly": false,
        "reason": "Top priority for offline/AFK Star farming.",
        "telescopeReq": 0,
        "superStarMilestones": [
          {
            "level": 5,
            "cost": 10
          },
          {
            "level": 10,
            "cost": 25
          },
          {
            "level": 15,
            "cost": 50
          }
        ],
        "costSpec": {
          "base": 5500,
          "scale": 1.25,
          "overrideLevel": {
            "5": 10,
            "6": 16790,
            "10": 25,
            "11": 51220,
            "15": 50
          },
          "overrideCostType": {
            "1": "Virtual Vein",
            "2": "Cloud Vein",
            "3": "Deepsea Vein",
            "4": "Magma Vein",
            "5": "Super Star",
            "6": "Atomic Vein",
            "7": "Beach Vein",
            "8": "Magma Vein",
            "9": "Valley Vein",
            "10": "Super Star",
            "11": "Cloud Vein",
            "12": "Space Vein",
            "13": "Magma Vein",
            "14": "Atomic Vein",
            "15": "Super Star"
          }
        }
      },
      {
        "index": 2,
        "id": "star-spawn-rate",
        "name": "Star Spawn Rate",
        "maxLevel": 20,
        "usesSuperStars": true,
        "priorityRank": 3,
        "costNote": "Base 6,500, 1.25x (SS at Lv 5, 10, 15)",
        "effect": "Star spawn rate +5% (also boosts Super Stars)",
        "avoidEarly": false,
        "reason": "Top priority for both Star and Super Star rates.",
        "telescopeReq": 0,
        "superStarMilestones": [
          {
            "level": 5,
            "cost": 10
          },
          {
            "level": 10,
            "cost": 25
          },
          {
            "level": 15,
            "cost": 50
          }
        ],
        "costSpec": {
          "base": 6500,
          "scale": 1.25,
          "overrideLevel": {
            "5": 10,
            "6": 19840,
            "10": 25,
            "11": 60540,
            "15": 50,
            "16": 184740
          },
          "overrideCostType": {
            "1": "Magma Vein",
            "2": "Space Vein",
            "3": "Cloud Vein",
            "4": "Virtual Vein",
            "5": "Super Star",
            "6": "Deepsea Vein",
            "7": "Cloud Vein",
            "8": "Valley Vein",
            "9": "Space Vein",
            "10": "Super Star",
            "11": "Deepsea Vein",
            "12": "Beach Vein",
            "13": "Cloud Vein",
            "14": "Valley Vein",
            "15": "Super Star",
            "16": "Space Vein",
            "17": "Atomic Vein",
            "18": "Virtual Vein",
            "19": "Magma Vein",
            "20": "Deepsea Vein"
          }
        }
      },
      {
        "index": 3,
        "id": "double-star-chance",
        "name": "Double Star Chance",
        "maxLevel": 20,
        "usesSuperStars": true,
        "priorityRank": 4,
        "costNote": "Base 7,500, 1.25x (SS at Lv 5, 10, 15)",
        "effect": "Chance for 2 Stars at once +5%",
        "avoidEarly": false,
        "reason": "Doubles regular Star yield.",
        "telescopeReq": 0,
        "superStarMilestones": [
          {
            "level": 5,
            "cost": 10
          },
          {
            "level": 10,
            "cost": 25
          },
          {
            "level": 15,
            "cost": 50
          }
        ],
        "costSpec": {
          "base": 7500,
          "scale": 1.25,
          "overrideLevel": {
            "5": 10,
            "6": 22890,
            "10": 25,
            "11": 69850,
            "15": 50,
            "16": 213160
          },
          "overrideCostType": {
            "1": "Space Vein",
            "2": "Magma Vein",
            "3": "Cloud Vein",
            "4": "Virtual Vein",
            "5": "Super Star",
            "6": "Atomic Vein",
            "7": "Deepsea Vein",
            "8": "Space Vein",
            "9": "Atomic Vein",
            "10": "Super Star",
            "11": "Beach Vein",
            "12": "Deepsea Vein",
            "13": "Cloud Vein",
            "14": "Virtual Vein",
            "15": "Super Star",
            "16": "Space Vein",
            "17": "Magma Vein",
            "18": "Deepsea Vein",
            "19": "Beach Vein",
            "20": "Valley Vein"
          }
        }
      },
      {
        "index": 4,
        "id": "super-star-spawn-rate",
        "name": "Super Star Spawn Rate",
        "maxLevel": 25,
        "usesSuperStars": true,
        "priorityRank": 5,
        "costNote": "Base 9,500, 1.25x (SS at Lv 5, 10, 15)",
        "effect": "Super Star spawn rate +2%",
        "avoidEarly": false,
        "reason": "Core Super Star income.",
        "telescopeReq": 0,
        "superStarMilestones": [
          {
            "level": 5,
            "cost": 10
          },
          {
            "level": 10,
            "cost": 25
          },
          {
            "level": 15,
            "cost": 50
          }
        ],
        "costSpec": {
          "base": 9500,
          "scale": 1.25,
          "overrideLevel": {
            "5": 10,
            "6": 28992,
            "10": 25,
            "11": 88480,
            "15": 50,
            "16": 270010,
            "21": 206000000.0
          },
          "overrideCostType": {
            "1": "Cloud Vein",
            "2": "Virtual Vein",
            "3": "Atomic Vein",
            "4": "Magma Vein",
            "5": "Super Star",
            "6": "Cloud Vein",
            "7": "Beach Vein",
            "8": "Cloud Vein",
            "9": "Space Vein",
            "10": "Super Star",
            "11": "Virtual Vein",
            "12": "Cloud Vein",
            "13": "Beach Vein",
            "14": "Atomic Vein",
            "15": "Super Star",
            "16": "Cloud Vein",
            "17": "Valley Vein",
            "18": "Space Vein",
            "19": "Magma Vein",
            "20": "Beach Vein",
            "21": "Valley Vein",
            "22": "Volcano Vein",
            "23": "Roman Vein",
            "24": "Industrial Vein",
            "25": "Jungle Vein"
          }
        }
      },
      {
        "index": 5,
        "id": "star-supernova-chance",
        "name": "Star Supernova Chance",
        "maxLevel": 25,
        "usesSuperStars": true,
        "priorityRank": 6,
        "costNote": "Base 50,000, 1.30x (SS at Lv 5, 10, 15)",
        "effect": "Stars can Supernova (10x) +0.5%",
        "avoidEarly": false,
        "reason": "Huge 10x multiplier.",
        "telescopeReq": 10,
        "superStarMilestones": [
          {
            "level": 5,
            "cost": 50
          },
          {
            "level": 10,
            "cost": 125
          },
          {
            "level": 15,
            "cost": 250
          }
        ],
        "costSpec": {
          "base": 50000,
          "scale": 1.3,
          "overrideLevel": {
            "5": 50,
            "6": 185650,
            "10": 125,
            "11": 689290,
            "15": 250,
            "16": 2560000,
            "21": 237560000
          },
          "overrideCostType": {
            "1": "Atomic Vein",
            "2": "Beach Vein",
            "3": "Space Vein",
            "4": "Valley Vein",
            "5": "Super Star",
            "6": "Magma Vein",
            "7": "Cloud Vein",
            "8": "Virtual Vein",
            "9": "Deepsea Vein",
            "10": "Super Star",
            "11": "Beach Vein",
            "12": "Valley Vein",
            "13": "Atomic Vein",
            "14": "Virtual Vein",
            "15": "Super Star",
            "16": "Cloud Vein",
            "17": "Beach Vein",
            "18": "Deepsea Vein",
            "19": "Valley Vein",
            "20": "Cloud Vein",
            "21": "Jurassic Vein",
            "22": "Roman Vein",
            "23": "Industrial Vein",
            "24": "Warfront Vein",
            "25": "Neon Vein"
          }
        }
      },
      {
        "index": 6,
        "id": "super-star-10x-chance",
        "name": "Super Star 10x Chance",
        "maxLevel": 25,
        "usesSuperStars": false,
        "priorityRank": 7,
        "costNote": "Base 95,000, 1.30x (Mixed Veins)",
        "effect": "Chance for 10x Super Stars +0.2%",
        "avoidEarly": false,
        "reason": "Strong Super Star burst.",
        "telescopeReq": 12,
        "costSpec": {
          "base": 95000,
          "scale": 1.3,
          "overrideLevel": {
            "21": 451370000
          },
          "overrideCostType": {
            "1": "Deepsea Vein",
            "2": "Beach Vein",
            "3": "Valley Vein",
            "4": "Jungle Vein",
            "5": "Volcano Vein",
            "6": "Valley Vein",
            "7": "Jungle Vein",
            "8": "Volcano Vein",
            "9": "Jungle Vein",
            "10": "Volcano Vein",
            "11": "Jungle Vein",
            "12": "Volcano Vein",
            "13": "Jungle Vein",
            "14": "Volcano Vein",
            "15": "Jungle Vein",
            "16": "Volcano Vein",
            "17": "Jungle Vein",
            "18": "Volcano Vein",
            "19": "Jungle Vein",
            "20": "Volcano Vein",
            "21": "Jungle Vein",
            "22": "Volcano Vein",
            "23": "Jungle Vein",
            "24": "Volcano Vein",
            "25": "Neon Vein"
          }
        }
      },
      {
        "index": 7,
        "id": "star-supergiant-chance",
        "name": "Star Supergiant Chance",
        "maxLevel": 25,
        "usesSuperStars": false,
        "priorityRank": 8,
        "costNote": "Base 1,000,000, 1.30x (Mixed Veins)",
        "effect": "Stars can Supergiant (3x) +0.2%",
        "avoidEarly": false,
        "reason": "Enables Novagiant combos.",
        "telescopeReq": 14,
        "costSpec": {
          "base": 1000000,
          "scale": 1.3,
          "overrideLevel": {
            "21": 950250000
          },
          "overrideCostType": {
            "1": "Jurassic Vein",
            "2": "Jungle Vein",
            "3": "Deepsea Vein",
            "4": "Roman Vein",
            "5": "Volcano Vein",
            "6": "Jurassic Vein",
            "7": "Industrial Vein",
            "8": "Valley Vein",
            "9": "Jungle Vein",
            "10": "Roman Vein",
            "11": "Volcano Vein",
            "12": "Industrial Vein",
            "13": "Jurassic Vein",
            "14": "Deepsea Vein",
            "15": "Valley Vein",
            "16": "Roman Vein",
            "17": "Industrial Vein",
            "18": "Jurassic Vein",
            "19": "Volcano Vein",
            "20": "Industrial Vein",
            "21": "Jurassic Vein",
            "22": "Roman Vein",
            "23": "Industrial Vein",
            "24": "Warfront Vein",
            "25": "Neon Vein"
          }
        }
      },
      {
        "index": 8,
        "id": "capper-upper",
        "name": "Capper Upper",
        "maxLevel": 5,
        "usesSuperStars": false,
        "priorityRank": 9,
        "costNote": "Base 500,000,000, 1.30x (W3 Veins)",
        "effect": "Increases cap of upgrades 4-7 by +1/lv (+5 total)",
        "avoidEarly": false,
        "reason": "Unlocks extra levels on core star rates.",
        "telescopeReq": 17,
        "costSpec": {
          "base": 500000000,
          "scale": 1.3,
          "overrideCostType": {
            "1": "Jurassic Vein",
            "2": "Roman Vein",
            "3": "Industrial Vein",
            "4": "Warfront Vein",
            "5": "Neon Vein"
          }
        }
      },
      {
        "index": 9,
        "id": "super-star-supergiant-chance",
        "name": "Super Star Supergiant Chance",
        "maxLevel": 20,
        "usesSuperStars": false,
        "priorityRank": 15,
        "costNote": "Base 35b, 1.30x (W2/W3 Veins)",
        "effect": "Super Stars can Supergiant +0.15%",
        "avoidEarly": true,
        "reason": "Too expensive early in W3; avoid until late W3.",
        "telescopeReq": 18,
        "costSpec": {
          "base": 35000000000.0,
          "scale": 1.3,
          "overrideCostType": {
            "1": "Volcano Vein",
            "2": "Jurassic Vein",
            "3": "Roman Vein",
            "4": "Industrial Vein",
            "5": "Jungle Vein",
            "6": "Volcano Vein",
            "7": "Jurassic Vein",
            "8": "Roman Vein",
            "9": "Industrial Vein",
            "10": "Jungle Vein",
            "11": "Volcano Vein",
            "12": "Jurassic Vein",
            "13": "Roman Vein",
            "14": "Industrial Vein",
            "15": "Jungle Vein",
            "16": "Volcano Vein",
            "17": "Jurassic Vein",
            "18": "Roman Vein",
            "19": "Industrial Vein",
            "20": "Warfront Vein"
          }
        }
      },
      {
        "index": 10,
        "id": "all-star-multiplier",
        "name": "All Star Multiplier",
        "maxLevel": 30,
        "usesSuperStars": false,
        "priorityRank": 16,
        "costNote": "Base 60b, 1.45x (W3 Veins)",
        "effect": "Value of all Stars +0.01x",
        "avoidEarly": true,
        "reason": "Too expensive early in W3; avoid until late W3.",
        "telescopeReq": 18,
        "costSpec": {
          "base": 60000000000.0,
          "scale": 1.45,
          "overrideCostType": {
            "1": "Industrial Vein",
            "2": "Warfront Vein",
            "3": "Jurassic Vein",
            "4": "Roman Vein",
            "5": "Industrial Vein",
            "6": "Warfront Vein",
            "7": "Neon Vein",
            "8": "Roman Vein",
            "9": "Industrial Vein",
            "10": "Warfront Vein",
            "11": "Neon Vein",
            "12": "Jurassic Vein",
            "13": "Roman Vein",
            "14": "Warfront Vein",
            "15": "Jurassic Vein",
            "16": "Roman Vein",
            "17": "Industrial Vein",
            "18": "Neon Vein",
            "19": "Jurassic Vein",
            "20": "Warfront Vein",
            "21": "Warfront Vein",
            "22": "Beach Vein",
            "23": "Neon Vein",
            "24": "Warfront Vein",
            "25": "Industrial Vein",
            "26": "Roman Vein",
            "27": "Deepsea Vein",
            "28": "Neon Vein",
            "29": "Warfront Vein",
            "30": "Neon Vein"
          }
        }
      },
      {
        "index": 11,
        "id": "super-star-radiant-chance",
        "name": "Super Star Radiant Chance",
        "maxLevel": 25,
        "usesSuperStars": false,
        "priorityRank": 10,
        "costNote": "Base 10t, 1.45x (W4 Veins)",
        "effect": "Super Stars can be Radiant +0.15%",
        "avoidEarly": false,
        "reason": "W4 Radiant scaling.",
        "telescopeReq": 19,
        "costSpec": {
          "base": 10000000000000.0,
          "scale": 1.45,
          "overrideCostType": {
            "1": "Wonderland Vein",
            "2": "Wonderland Vein",
            "3": "Wonderland Vein",
            "4": "Wonderland Vein",
            "5": "Wonderland Vein",
            "6": "Pirate Vein",
            "7": "Wonderland Vein",
            "8": "Pirate Vein",
            "9": "Wonderland Vein",
            "10": "Pirate Vein",
            "11": "Arabian Vein",
            "12": "Pirate Vein",
            "13": "Wonderland Vein",
            "14": "Pirate Vein",
            "15": "Wonderland Vein",
            "16": "Arabian Vein",
            "17": "Pirate Vein",
            "18": "Wonderland Vein",
            "19": "Pirate Vein",
            "20": "Wonderland Vein",
            "21": "Arabian Vein",
            "22": "Pirate Vein",
            "23": "Wonderland Vein",
            "24": "Pirate Vein",
            "25": "Wonderland Vein"
          }
        }
      },
      {
        "index": 12,
        "id": "star-radiant-multi",
        "name": "Star Radiant Multi",
        "maxLevel": 25,
        "usesSuperStars": false,
        "priorityRank": 11,
        "costNote": "Base 5qi, 1.35x (Enchanted)",
        "effect": "Radiant Star Multiplier +1%",
        "avoidEarly": false,
        "reason": "W4 late scaling.",
        "telescopeReq": 20,
        "costSpec": {
          "base": 5e+18,
          "scale": 1.35,
          "defaultType": "Enchanted Vein"
        }
      },
      {
        "index": 13,
        "id": "novagiant-combo-multi",
        "name": "Novagiant Combo Multi",
        "maxLevel": 30,
        "usesSuperStars": false,
        "priorityRank": 12,
        "costNote": "Base 10qi, 1.30x (Candyland)",
        "effect": "Novagiant Combo Multiplier +1.5%",
        "avoidEarly": false,
        "reason": "W4 late scaling.",
        "telescopeReq": 21,
        "costSpec": {
          "base": 1e+19,
          "scale": 1.3,
          "defaultType": "Candyland Vein"
        }
      },
      {
        "index": 14,
        "id": "super-star-radiant-multi",
        "name": "Super Star Radiant Multi",
        "maxLevel": 30,
        "usesSuperStars": false,
        "priorityRank": 13,
        "costNote": "Base 5sx, 1.30x (Enchanted)",
        "effect": "Super Star Radiant Multiplier +1.5%",
        "avoidEarly": false,
        "reason": "W4 late scaling.",
        "telescopeReq": 22,
        "costSpec": {
          "base": 5e+21,
          "scale": 1.3,
          "defaultType": "Enchanted Vein"
        }
      },
      {
        "index": 15,
        "id": "all-supergiant-multi",
        "name": "All Supergiant Multi",
        "maxLevel": 30,
        "usesSuperStars": false,
        "priorityRank": 14,
        "costNote": "Base 30sx, 1.30x (Candyland)",
        "effect": "All Supergiant Multipliers +0.75%",
        "avoidEarly": false,
        "reason": "W4 late scaling.",
        "telescopeReq": 23,
        "costSpec": {
          "base": 3e+22,
          "scale": 1.3,
          "defaultType": "Candyland Vein"
        }
      }
    ],
    "superStarUpgrades": [
      {
        "index": 0,
        "id": "rainbow-vein-chance",
        "name": "Rainbow Vein Chance",
        "maxLevel": 10,
        "priorityRank": 2,
        "costNote": "Base 15 SS, 1.30x",
        "effect": "+1% Rainbow Vein Chance",
        "avoidEarly": true,
        "reason": "Avoid SS tab until Regular Upgrades needing SS are bought.",
        "telescopeReq": 0,
        "unlockPrevLevel": 0
      },
      {
        "index": 1,
        "id": "double-contract-points",
        "name": "Double Contract Points",
        "maxLevel": 10,
        "priorityRank": 3,
        "costNote": "Base 20 SS, 1.30x",
        "effect": "+2% Double Contract Points",
        "avoidEarly": true,
        "reason": "Unlock gate (5) for later SS upgrades.",
        "telescopeReq": 0,
        "unlockPrevLevel": 5
      },
      {
        "index": 2,
        "id": "experience-gain",
        "name": "Experience Gain",
        "maxLevel": 10,
        "priorityRank": 4,
        "costNote": "Base 25 SS, 1.30x",
        "effect": "+25% Experience Gain",
        "avoidEarly": true,
        "reason": "Unlock gate (5) for later SS upgrades.",
        "telescopeReq": 0,
        "unlockPrevLevel": 5
      },
      {
        "index": 3,
        "id": "item-duration",
        "name": "Item Duration",
        "maxLevel": 10,
        "priorityRank": 5,
        "costNote": "Base 30 SS, 1.30x",
        "effect": "+3% Item Duration",
        "avoidEarly": true,
        "reason": "Helps Starfruit/Ice Cream uptime.",
        "telescopeReq": 0,
        "unlockPrevLevel": 5
      },
      {
        "index": 4,
        "id": "base-game-speed",
        "name": "Base Game Speed",
        "maxLevel": 10,
        "priorityRank": 1,
        "costNote": "Base 150 SS, 1.30x",
        "effect": "+2% Base Game Speed",
        "avoidEarly": true,
        "reason": "Strong global speed boost once SS tab is started.",
        "telescopeReq": 0,
        "unlockPrevLevel": 5
      },
      {
        "index": 5,
        "id": "star-level-caps",
        "name": "Star Level Caps",
        "maxLevel": 2,
        "priorityRank": 6,
        "costNote": "Base 1,500 SS, 4.60x",
        "effect": "+1 to all Stars",
        "avoidEarly": true,
        "reason": "Unlocks +2 cap on every Star.",
        "telescopeReq": 0,
        "unlockPrevLevel": 5
      },
      {
        "index": 6,
        "id": "aries-gemini-cancer-cap",
        "name": "Aries, Gemini, Cancer Cap",
        "maxLevel": 3,
        "priorityRank": 7,
        "costNote": "Base 2,000 SS, 1.75x",
        "effect": "+2 Cap to Aries, Gemini, Cancer",
        "avoidEarly": true,
        "reason": "Extends Gemini Star Spawn Rate.",
        "telescopeReq": 0,
        "unlockPrevLevel": 2
      },
      {
        "index": 7,
        "id": "virgo-aqua-ophi-cap",
        "name": "Virgo, Aqua, Ophi Cap",
        "maxLevel": 3,
        "priorityRank": 8,
        "costNote": "Base 3,500 SS, 1.75x (Lv3=9,750)",
        "effect": "+1 Cap to Virgo, Aquarius, Ophiuchus",
        "avoidEarly": true,
        "reason": "Extends Virgo & Ophiuchus.",
        "telescopeReq": 0,
        "unlockPrevLevel": 3
      },
      {
        "index": 8,
        "id": "supergiant-star-multiplier",
        "name": "Supergiant Star Multiplier",
        "maxLevel": 20,
        "priorityRank": 9,
        "costNote": "Base 3,000 SS, 1.30x",
        "effect": "+10% Supergiant Star Multiplier",
        "avoidEarly": true,
        "reason": "Scales Supergiant & Novagiant.",
        "telescopeReq": 14,
        "unlockPrevLevel": 3
      },
      {
        "index": 9,
        "id": "golden-ore-multiplier",
        "name": "Golden Ore Multiplier",
        "maxLevel": 15,
        "priorityRank": 10,
        "costNote": "Base 50,000 SS, 1.25x",
        "effect": "+0.06x Golden Ore Multiplier",
        "avoidEarly": true,
        "reason": "Solid ore scaling.",
        "telescopeReq": 17,
        "unlockPrevLevel": 15
      },
      {
        "index": 10,
        "id": "banked-freebies-lootbugs",
        "name": "Banked Freebies & Lootbugs",
        "maxLevel": 5,
        "priorityRank": 11,
        "costNote": "Base 100,000 SS, 1.30x",
        "effect": "+1 Banked Freebies & Lootbugs",
        "avoidEarly": true,
        "reason": "Great QoL & offline gem cap.",
        "telescopeReq": 17,
        "unlockPrevLevel": 5
      },
      {
        "index": 11,
        "id": "elixir-void-grade-cap",
        "name": "Elixir & Void Grade Cap",
        "maxLevel": 5,
        "priorityRank": 12,
        "costNote": "Base 175,000 SS, 1.30x",
        "effect": "+2 Elixir & Void Grade Cap",
        "avoidEarly": true,
        "reason": "Boosts Elixir & Void drones.",
        "telescopeReq": 17,
        "unlockPrevLevel": 5
      },
      {
        "index": 12,
        "id": "unlock-black-hole",
        "name": "Unlock the Black Hole",
        "maxLevel": 1,
        "priorityRank": 13,
        "costNote": "2,500,000 SS",
        "effect": "Unlocks Black Hole",
        "avoidEarly": true,
        "reason": "Major W3 milestone (OB60+ / between 8th Gilded & 3rd Plat).",
        "telescopeReq": 18,
        "unlockPrevLevel": 5
      },
      {
        "index": 13,
        "id": "lootbug-loot-multiplier",
        "name": "Lootbug Loot Multiplier",
        "maxLevel": 20,
        "priorityRank": 14,
        "costNote": "Base 875,000 SS, 1.35x",
        "effect": "+1.5% Lootbug Loot Multiplier",
        "avoidEarly": true,
        "reason": "Boosts Lootbug rewards.",
        "telescopeReq": 18,
        "unlockPrevLevel": 1
      },
      {
        "index": 14,
        "id": "novagiant-combo-multiplier",
        "name": "Novagiant Combo Multiplier",
        "maxLevel": 15,
        "priorityRank": 15,
        "costNote": "Base 1,150,000 SS, 1.35x",
        "effect": "+2% Novagiant Combo Multiplier",
        "avoidEarly": true,
        "reason": "Star scaling.",
        "telescopeReq": 18,
        "unlockPrevLevel": 5
      },
      {
        "index": 15,
        "id": "fish-income-multiplier",
        "name": "Fish Income Multiplier",
        "maxLevel": 15,
        "priorityRank": 16,
        "costNote": "Base 1,350,000 SS, 1.35x",
        "effect": "+1.25% Fish Income Multiplier",
        "avoidEarly": true,
        "reason": "Fishing scaling.",
        "telescopeReq": 18,
        "unlockPrevLevel": 5
      },
      {
        "index": 16,
        "id": "galactic-floor-chance",
        "name": "Galactic Floor Chance",
        "maxLevel": 20,
        "priorityRank": 17,
        "costNote": "2.75m*(1.30+0.01n)^n",
        "effect": "+0.25% Galactic Floor Chance",
        "avoidEarly": true,
        "reason": "W4 floor scaling.",
        "telescopeReq": 19,
        "unlockPrevLevel": 5
      },
      {
        "index": 17,
        "id": "golden-ore-chance",
        "name": "Golden Ore Chance",
        "maxLevel": 20,
        "priorityRank": 18,
        "costNote": "3.5m*(1.30+0.01n)^n",
        "effect": "+0.3% Golden Ore Chance",
        "avoidEarly": true,
        "reason": "W4 ore scaling.",
        "telescopeReq": 19,
        "unlockPrevLevel": 5
      },
      {
        "index": 18,
        "id": "star-radiant-chance",
        "name": "Star Radiant Chance",
        "maxLevel": 20,
        "priorityRank": 19,
        "costNote": "4.75m*(1.30+0.01n)^n",
        "effect": "+0.1% Star Radiant Chance",
        "avoidEarly": true,
        "reason": "W4 radiant scaling.",
        "telescopeReq": 19,
        "unlockPrevLevel": 5
      },
      {
        "index": 19,
        "id": "galactic-portal-multi",
        "name": "Galactic Portal Multi",
        "maxLevel": 20,
        "priorityRank": 20,
        "costNote": "425m*(1.30+0.01n)^n",
        "effect": "+2% Galactic Portal Multi",
        "avoidEarly": true,
        "reason": "W4 portal scaling.",
        "telescopeReq": 20,
        "unlockPrevLevel": 5
      },
      {
        "index": 20,
        "id": "arcanist-mana-regen",
        "name": "Arcanist Mana Regen",
        "maxLevel": 20,
        "priorityRank": 21,
        "costNote": "875m*(1.30+0.01n)^n",
        "effect": "+1.25% Arcanist Mana Regen",
        "avoidEarly": true,
        "reason": "OB70+ Arcanist scaling.",
        "telescopeReq": 21,
        "unlockPrevLevel": 5
      },
      {
        "index": 21,
        "id": "unlock-spell-blue-giant",
        "name": "Unlock Spell: Blue Giant",
        "maxLevel": 1,
        "priorityRank": 22,
        "costNote": "10b SS",
        "effect": "Unlocks Blue Giant Spell",
        "avoidEarly": true,
        "reason": "OB70+ Arcanist spell.",
        "telescopeReq": 21,
        "unlockPrevLevel": 5
      }
    ],
    "veins": [
      {
        "index": 0,
        "id": "stone",
        "name": "Stone Vein",
        "world": 1,
        "unlockCost": "75k Adamant + 75k Runite",
        "spawn2xCost": "100 Gems + 7.50m Copper + 7.50m Mithril",
        "spawn2xGems": 100
      },
      {
        "index": 1,
        "id": "magma",
        "name": "Magma Vein",
        "world": 1,
        "unlockCost": "425 Stone Veins + 925k Obsidian + 925k Demonite",
        "spawn2xCost": "120 Gems + 11.25m Amethyst + 11.25m Topaz",
        "spawn2xGems": 120
      },
      {
        "index": 2,
        "id": "virtual",
        "name": "Virtual Vein",
        "world": 1,
        "unlockCost": "745 Magma Veins + 2.95m VR-Demonite + 2.95m VR-ERROR",
        "spawn2xCost": "140 Gems + 16.85m VR-Tin + 16.85m VR-Amethyst",
        "spawn2xGems": 140
      },
      {
        "index": 3,
        "id": "space",
        "name": "Space Vein",
        "world": 1,
        "unlockCost": "1,050 Virtual Veins + 5.85m Meteorite + 5.85m Singularity",
        "spawn2xCost": "160 Gems + 25.25m Lunarium + 25.25m Earth-C-137",
        "spawn2xGems": 160
      },
      {
        "index": 4,
        "id": "cloud",
        "name": "Cloud Vein",
        "world": 1,
        "unlockCost": "1,350 Space Veins + 9.5m Angelite + 9.5m Elysium",
        "spawn2xCost": "180 Gems + 37.95m Halium + 37.95m Blasphemite",
        "spawn2xGems": 180
      },
      {
        "index": 5,
        "id": "atomic",
        "name": "Atomic Vein",
        "world": 1,
        "unlockCost": "1,850 Cloud Veins + 14.7m Radion-73 + 14.7m Cranium",
        "spawn2xCost": "200 Gems + 56.85m Enemite + 56.85m Beepboopium",
        "spawn2xGems": 200
      },
      {
        "index": 6,
        "id": "deepsea",
        "name": "Deepsea Vein",
        "world": 2,
        "unlockCost": "7,550 Atomic Veins + 82.25m Lapis + 82.25m Quartz",
        "spawn2xCost": "500 Gems + 85.25m Glacialite + 85.25m Twinklestone",
        "spawn2xGems": 500
      },
      {
        "index": 7,
        "id": "beach",
        "name": "Beach Vein",
        "world": 2,
        "unlockCost": "11.28k Deepsea Veins + 125.5m Sandcasium + 125.5m Clamite",
        "spawn2xCost": "600 Gems + 128.5m Thunderstone + 128.5m Crabrock",
        "spawn2xGems": 600
      },
      {
        "index": 8,
        "id": "valley",
        "name": "Valley Vein",
        "world": 2,
        "unlockCost": "16.96k Beach Veins + 195.5m Hailstone + 195.5m Frostbite",
        "spawn2xCost": "700 Gems + 195.5m Icebloom + 195.5m Pinguinus",
        "spawn2xGems": 700
      },
      {
        "index": 9,
        "id": "jungle",
        "name": "Jungle Vein",
        "world": 2,
        "unlockCost": "385k Valley Veins + 2.85b Macawrock + 2.85b Cocore",
        "spawn2xCost": "800 Gems + 2.90b Rafflenium + 2.90b Carnivorian",
        "spawn2xGems": 800
      },
      {
        "index": 10,
        "id": "volcano",
        "name": "Volcano Vein",
        "world": 2,
        "unlockCost": "585k Jungle Veins + 8.55b Infernite + 8.55b Blood-Onyx",
        "spawn2xCost": "900 Gems + 8.75b Cyrogem + 8.75b Pinnaclite",
        "spawn2xGems": 900
      },
      {
        "index": 11,
        "id": "jurassic",
        "name": "Jurassic Vein",
        "world": 3,
        "unlockCost": "5.5m Volcano Veins + 750b Omeletite + 750b Resinite",
        "spawn2xCost": "1,500 Gems + 25.5t Impactium + 25.5t Tricerastone",
        "spawn2xGems": 1500
      },
      {
        "index": 12,
        "id": "roman",
        "name": "Roman Vein",
        "world": 3,
        "unlockCost": "20.5m Jurassic Veins + 7.5t Duelysium + 7.5t Arcusite",
        "spawn2xCost": "1,600 Gems + 125.5t Phalanxite + 125.5t Guardium",
        "spawn2xGems": 1600
      },
      {
        "index": 13,
        "id": "industrial",
        "name": "Industrial Vein",
        "world": 3,
        "unlockCost": "92.5m Roman Veins + 52.5t Cognite + 52.5t Telophite",
        "spawn2xCost": "1,700 Gems + 350.5t Steamstone + 350.5t Equinine",
        "spawn2xGems": 1700
      },
      {
        "index": 14,
        "id": "warfront",
        "name": "Warfront Vein",
        "world": 3,
        "unlockCost": "250m Industrial Veins + 5.5q Dynamite + 5.5q Genevium",
        "spawn2xCost": "1,800 Gems + 25.5q Manhattite + 25.5q Rationium",
        "spawn2xGems": 1800
      },
      {
        "index": 15,
        "id": "neon",
        "name": "Neon Vein",
        "world": 3,
        "unlockCost": "550.5m Warfront Veins + 25.12q Vaporium + 25.12q Palmite",
        "spawn2xCost": "1,900 Gems + 325.5q Ransomite + 325.5q MVPD-1988",
        "spawn2xGems": 1900
      },
      {
        "index": 16,
        "id": "wonderland",
        "name": "Wonderland Vein",
        "world": 4,
        "unlockCost": "1.25q Neon Veins + 4.75oc Chronite + 4.25oc Hattium",
        "spawn2xCost": "100k Gems + 126oc Pishalvite + 116oc Teatimium",
        "spawn2xGems": 100000
      },
      {
        "index": 17,
        "id": "pirate",
        "name": "Pirate Vein",
        "world": 4,
        "unlockCost": "150.5t Wonderland Veins + 275oc Rumium + 265oc Anchorium",
        "spawn2xCost": "200k Gems + 40.5no Mateyum + 40no Hookite",
        "spawn2xGems": 200000
      },
      {
        "index": 18,
        "id": "arabian",
        "name": "Arabian Vein",
        "world": 4,
        "unlockCost": "2.5q Pirate Veins + 90.1no Carpetite + 80.1no Djinnium",
        "spawn2xCost": "300k Gems + 951no Sinbadium + 901no Turbanite",
        "spawn2xGems": 300000
      },
      {
        "index": 19,
        "id": "enchanted",
        "name": "Enchanted Vein",
        "world": 4,
        "unlockCost": "1.85qi Arabian Veins + 75.5udc Carriagum + 60.5udc Crystal-Rose",
        "spawn2xCost": "400k Gems + 950udc Frogstone + 900udc Slipperite",
        "spawn2xGems": 400000
      },
      {
        "index": 20,
        "id": "candyland",
        "name": "Candyland Vein",
        "world": 4,
        "unlockCost": "3.55qi Enchanted Veins + 50.5ddc Jellystone + 30.5ddc Lollipopite",
        "spawn2xCost": "500k Gems + 950ddc Mintium + 900ddc Neopolium",
        "spawn2xGems": 500000
      }
    ],
    "telescopeVeinByLevel": {
      "1": 0,
      "2": 1,
      "3": 2,
      "4": 3,
      "6": 5,
      "7": 4,
      "8": 7,
      "10": 8,
      "11": 4,
      "13": 8,
      "14": 11,
      "15": 12,
      "16": 13,
      "17": 14,
      "18": 15,
      "19": 16,
      "20": 19,
      "21": 20,
      "22": 20,
      "23": 19
    }
  },
  "archaeology": {
    "sourceUrl": "https://shminer.miraheze.org/wiki/Archaeology",
    "unlockObelisk": 30,
    "upgrades": [
      {
        "id": "gem-fragment-gain",
        "name": "Gem Upgrade: Fragment Gain & Loot Mod Chance",
        "currency": "gems",
        "priorityRank": 1,
        "minObelisk": 37,
        "phase": "post_plat_gems",
        "costNote": "20,790 Gems (A0, 25 lvls); 25x A1; 50x A2",
        "reason": "Buy 1st among Arch Gem Upgrades (20,790 Gems A0). Save Arch seconds until Fragment, Stamina & XP are all maxed.",
        "fragmentType": "Gems",
        "maxLevel": 25,
        "stageUnlock": 0,
        "baseCosts": [
          500,
          12500,
          25000
        ],
        "costMult": 1.05,
        "costCap": [
          1000,
          null,
          null
        ],
        "bonusPerLevel": "+2% Fragment Gain, +0.05% Loot Mod Ch.",
        "valueCategory": "gem",
        "gemOrder": 1
      },
      {
        "id": "gem-max-stamina",
        "name": "Gem Upgrade: Max Stamina & Stamina Mod Chance",
        "currency": "gems",
        "priorityRank": 2,
        "minObelisk": 37,
        "phase": "post_plat_gems",
        "costNote": "39,320 Gems (A0, 50 lvls); 25x A1; 50x A2",
        "reason": "Buy 2nd among Arch Gem Upgrades (39,320 Gems A0). Keep saving Arch seconds until XP is also maxed.",
        "fragmentType": "Gems",
        "maxLevel": 50,
        "stageUnlock": 0,
        "baseCosts": [
          300,
          7500,
          15000
        ],
        "costMult": 1.05,
        "costCap": [
          1000,
          null,
          null
        ],
        "bonusPerLevel": "+2 Max Stamina, +0.05% Stamina Mod Ch.",
        "valueCategory": "gem",
        "gemOrder": 2
      },
      {
        "id": "gem-arch-exp",
        "name": "Gem Upgrade: Arch Exp Gain & Exp Mod Chance",
        "currency": "gems",
        "priorityRank": 3,
        "minObelisk": 37,
        "phase": "post_plat_gems",
        "costNote": "18,217 Gems (A0, 25 lvls); 25x A1; 50x A2",
        "reason": "Buy 3rd among Arch Gem Upgrades (18,217 Gems A0) — after maxing Frag Gain, rushing Dio 5 (with Lv 50 condition), and gilding all cards. Once all 3 + Dio 5 coal upgrades (except coal cap & drone exp) are maxed, spend remaining banked seconds and push Gen Lv 20.",
        "fragmentType": "Gems",
        "maxLevel": 25,
        "stageUnlock": 0,
        "baseCosts": [
          400,
          10000,
          20000
        ],
        "costMult": 1.05,
        "costCap": [
          1000,
          null,
          null
        ],
        "bonusPerLevel": "+5% Arch Exp Gain, +0.05% Exp Mod Ch.",
        "valueCategory": "gem",
        "gemOrder": 3
      },
      {
        "id": "a0-unlock-ability",
        "name": "Unlock New Ability",
        "currency": "fragments",
        "priorityRank": 4,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Common/Rare/Epic (0.10/0.75/1.5)",
        "reason": "Max upgrades before buying Idols.",
        "fragmentType": "Common",
        "maxLevel": 3,
        "stageUnlock": 0,
        "bonusPerLevel": "Unlock Enrage / Flurry / Quake",
        "valueCategory": "ability_unlock",
        "customLevels": [
          {
            "level": 1,
            "fragmentType": "Common",
            "costs": [
              0.1,
              0.5,
              1.0
            ],
            "bonus": "Unlock Enrage (+20% Dmg, +100% Crit Dmg, 5 hits)"
          },
          {
            "level": 2,
            "fragmentType": "Rare",
            "costs": [
              0.75,
              3.75,
              7.5
            ],
            "bonus": "Unlock Flurry (+100% Atk Spd, +5 Stamina)"
          },
          {
            "level": 3,
            "fragmentType": "Epic",
            "costs": [
              1.5,
              7.5,
              15.0
            ],
            "bonus": "Unlock Quake (20% Dmg to all blocks, 5 hits)"
          }
        ]
      },
      {
        "id": "a0-flat-dmg-1",
        "name": "Flat Damage (+1/lv)",
        "currency": "fragments",
        "priorityRank": 5,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Common (0.5, 1.2x)",
        "reason": "Early 1-hit KO dirt blocks.",
        "fragmentType": "Common",
        "maxLevel": 25,
        "stageUnlock": 0,
        "baseCosts": [
          0.5,
          2.5,
          5
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+1 Flat Damage",
        "valueCategory": "damage_crit"
      },
      {
        "id": "a0-armor-pen-1",
        "name": "Armor Penetration (+1/lv)",
        "currency": "fragments",
        "priorityRank": 6,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Common (0.75, 1.2x)",
        "reason": "Push higher stages.",
        "fragmentType": "Common",
        "maxLevel": 25,
        "stageUnlock": 2,
        "baseCosts": [
          0.75,
          3.75,
          7.5
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+1 Armor Penetration",
        "valueCategory": "exp_utility"
      },
      {
        "id": "a0-exp-gain-1",
        "name": "Archaeology Exp Gain (+2%/lv)",
        "currency": "fragments",
        "priorityRank": 7,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Common (1, 1.2x)",
        "reason": "Faster Arch levels.",
        "fragmentType": "Common",
        "maxLevel": 25,
        "stageUnlock": 3,
        "baseCosts": [
          1,
          5,
          10
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+2% Arch Exp Gain",
        "valueCategory": "exp_utility"
      },
      {
        "id": "a0-crit-1",
        "name": "Crit Chance & Crit Damage",
        "currency": "fragments",
        "priorityRank": 8,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Common (2, 1.2x)",
        "reason": "Damage scaling.",
        "fragmentType": "Common",
        "maxLevel": 25,
        "stageUnlock": 4,
        "baseCosts": [
          2,
          10,
          20
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.25% Crit Ch., +1% Crit Dmg",
        "valueCategory": "damage_crit"
      },
      {
        "id": "a0-stam-1",
        "name": "Max Stamina & Stamina Mod Chance",
        "currency": "fragments",
        "priorityRank": 9,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Rare (2, 1.2x)",
        "reason": "Longer runs.",
        "fragmentType": "Rare",
        "maxLevel": 20,
        "stageUnlock": 5,
        "baseCosts": [
          2,
          10,
          20
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+2 Max Stamina, +0.05% Stamina Mod Ch.",
        "valueCategory": "stamina"
      },
      {
        "id": "a0-flat-dmg-2",
        "name": "Flat Damage (+2/lv)",
        "currency": "fragments",
        "priorityRank": 10,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Rare (3, 1.2x)",
        "reason": "Damage scaling.",
        "fragmentType": "Rare",
        "maxLevel": 20,
        "stageUnlock": 6,
        "baseCosts": [
          3,
          15,
          30
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+2 Flat Damage",
        "valueCategory": "damage_crit"
      },
      {
        "id": "a0-loot-mod-1",
        "name": "Loot Mod Gain Multi (+0.30x/lv)",
        "currency": "fragments",
        "priorityRank": 11,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Rare (4.5, 1.2x)",
        "reason": "Boosts fragment income.",
        "fragmentType": "Rare",
        "maxLevel": 10,
        "stageUnlock": 6,
        "baseCosts": [
          4.5,
          22.5,
          45
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.30x Loot Mod Gain Multi",
        "valueCategory": "fragment_income"
      },
      {
        "id": "a0-enrage",
        "name": "Enrage Damage/Crit Dmg & Cooldown",
        "currency": "fragments",
        "priorityRank": 12,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Rare (6, 1.2x)",
        "reason": "Ability scaling.",
        "fragmentType": "Rare",
        "maxLevel": 15,
        "stageUnlock": 7,
        "baseCosts": [
          6,
          30,
          60
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+2% Enrage Dmg/Crit Dmg, -1s CD",
        "valueCategory": "exp_utility"
      },
      {
        "id": "a0-flat-dmg-super-crit",
        "name": "Flat Damage & Super Crit Chance",
        "currency": "fragments",
        "priorityRank": 13,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Epic (3.5, 1.2x)",
        "reason": "High-value Epic upgrade.",
        "fragmentType": "Epic",
        "maxLevel": 25,
        "stageUnlock": 9,
        "baseCosts": [
          3.5,
          17.5,
          35
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+2 Flat Dmg, +0.35% Super Crit Ch.",
        "valueCategory": "damage_crit"
      },
      {
        "id": "a0-exp-frag-gain",
        "name": "Archaeology Exp Gain & Fragment Gain",
        "currency": "fragments",
        "priorityRank": 14,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Epic (5, 1.2x)",
        "reason": "High priority for fragment gain.",
        "fragmentType": "Epic",
        "maxLevel": 20,
        "stageUnlock": 10,
        "baseCosts": [
          5,
          25,
          50
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+3% Arch Exp, +2% Fragment Gain",
        "valueCategory": "fragment_income"
      },
      {
        "id": "a0-flurry",
        "name": "Flurry Stamina Gain & Cooldown",
        "currency": "fragments",
        "priorityRank": 15,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Epic (7.5, 1.2x)",
        "reason": "More stamina per run.",
        "fragmentType": "Epic",
        "maxLevel": 10,
        "stageUnlock": 11,
        "baseCosts": [
          7.5,
          37.5,
          75
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+1 Flurry Stamina, -1s CD",
        "valueCategory": "exp_utility"
      },
      {
        "id": "a0-max-stam-mod-gain",
        "name": "Max Stamina & Stamina Mod Gain",
        "currency": "fragments",
        "priorityRank": 16,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Epic (25, 1.2x)",
        "reason": "Stamina scaling.",
        "fragmentType": "Epic",
        "maxLevel": 5,
        "stageUnlock": 12,
        "baseCosts": [
          25,
          125,
          250
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+4 Max Stamina, +1 Stamina Mod Gain",
        "valueCategory": "stamina"
      },
      {
        "id": "a0-strength-buff",
        "name": "Strength Skill Buff: Flat Dmg & Dmg",
        "currency": "fragments",
        "priorityRank": 17,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Common (100, 1.2x)",
        "reason": "Skill scaling.",
        "fragmentType": "Common",
        "maxLevel": 5,
        "stageUnlock": 13,
        "baseCosts": [
          100,
          500,
          1000
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.2 Flat Dmg, +0.1% Dmg per Str",
        "valueCategory": "stat_points_cap"
      },
      {
        "id": "a0-agility-buff",
        "name": "Agility Skill Buff: Max Stam & Mod Ch.",
        "currency": "fragments",
        "priorityRank": 18,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Rare (50, 1.2x)",
        "reason": "Skill scaling.",
        "fragmentType": "Rare",
        "maxLevel": 5,
        "stageUnlock": 15,
        "baseCosts": [
          50,
          250,
          500
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+1 Max Stam, +0.02% Mod Ch. per Agi",
        "valueCategory": "stamina"
      },
      {
        "id": "a0-exp-max-stam-pct",
        "name": "Arch Exp Gain & Maximum Stamina %",
        "currency": "fragments",
        "priorityRank": 19,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Legendary (7, 1.2x)",
        "reason": "Legendary tier scaling.",
        "fragmentType": "Legendary",
        "maxLevel": 15,
        "stageUnlock": 17,
        "baseCosts": [
          7,
          35,
          70
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+5% Arch Exp, +1% Max Stamina",
        "valueCategory": "exp_utility"
      },
      {
        "id": "a0-armor-pen-cd",
        "name": "Armor Penetration & Ability Cooldown",
        "currency": "fragments",
        "priorityRank": 20,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Legendary (9, 1.2x)",
        "reason": "Ability uptime.",
        "fragmentType": "Legendary",
        "maxLevel": 10,
        "stageUnlock": 18,
        "baseCosts": [
          9,
          45,
          90
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+2% Armor Pen, -1s Ability CD",
        "valueCategory": "exp_utility"
      },
      {
        "id": "a0-crit-super-crit-dmg",
        "name": "Crit Damage & Super Crit Damage",
        "currency": "fragments",
        "priorityRank": 21,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Legendary (12, 1.2x)",
        "reason": "Crit scaling.",
        "fragmentType": "Legendary",
        "maxLevel": 20,
        "stageUnlock": 20,
        "baseCosts": [
          12,
          60,
          120
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+2% Crit Dmg, +2% Super Crit Dmg",
        "valueCategory": "damage_crit"
      },
      {
        "id": "a0-quake",
        "name": "Quake Attacks & Quake Cooldown",
        "currency": "fragments",
        "priorityRank": 22,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Legendary (15, 1.2x)",
        "reason": "Faster stage clears.",
        "fragmentType": "Legendary",
        "maxLevel": 10,
        "stageUnlock": 20,
        "baseCosts": [
          15,
          75,
          150
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+1 Quake Attack, -2s Quake CD",
        "valueCategory": "exp_utility"
      },
      {
        "id": "a0-perception-buff",
        "name": "Perception Skill Buff: Mod Ch. & Armor Pen",
        "currency": "fragments",
        "priorityRank": 23,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Rare (150, 1.2x)",
        "reason": "Skill scaling.",
        "fragmentType": "Rare",
        "maxLevel": 5,
        "stageUnlock": 22,
        "baseCosts": [
          150,
          750,
          1500
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.01% Mod Ch., +1 Armor Pen per Per",
        "valueCategory": "stat_points_cap"
      },
      {
        "id": "a0-intellect-buff",
        "name": "Intellect Skill Buff: Exp Gain & Mod Ch.",
        "currency": "fragments",
        "priorityRank": 24,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Epic (125, 1.2x)",
        "reason": "Skill scaling.",
        "fragmentType": "Epic",
        "maxLevel": 5,
        "stageUnlock": 24,
        "baseCosts": [
          125,
          625,
          1250
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+1% Exp Gain, +0.01% Mod Ch. per Int",
        "valueCategory": "stat_points_cap"
      },
      {
        "id": "a0-dmg-armor-pen",
        "name": "Damage & Armor Penetration",
        "currency": "fragments",
        "priorityRank": 25,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Mythic (6, 1.2x)",
        "reason": "Mythic tier scaling.",
        "fragmentType": "Mythic",
        "maxLevel": 20,
        "stageUnlock": 26,
        "baseCosts": [
          6,
          30,
          60
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+2% Damage, +3 Armor Pen",
        "valueCategory": "damage_crit"
      },
      {
        "id": "a0-super-ultra-crit",
        "name": "Super & Ultra Crit Chance",
        "currency": "fragments",
        "priorityRank": 26,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Mythic (10, 1.2x)",
        "reason": "Crit scaling.",
        "fragmentType": "Mythic",
        "maxLevel": 20,
        "stageUnlock": 28,
        "baseCosts": [
          10,
          50,
          100
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.35% Super Crit, +1% Ultra Crit Ch.",
        "valueCategory": "damage_crit"
      },
      {
        "id": "a0-exp-mod",
        "name": "EXP Mod Gain / Chance",
        "currency": "fragments",
        "priorityRank": 27,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Mythic (15, 1.2x)",
        "reason": "EXP scaling.",
        "fragmentType": "Mythic",
        "maxLevel": 20,
        "stageUnlock": 30,
        "baseCosts": [
          15,
          75,
          150
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.10x Exp Mod Gain, +0.10% Exp Mod Ch.",
        "valueCategory": "exp_utility"
      },
      {
        "id": "a0-instacharge-stam",
        "name": "Ability Instacharge / Max Stamina",
        "currency": "fragments",
        "priorityRank": 28,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Mythic (20, 1.2x)",
        "reason": "Ability uptime.",
        "fragmentType": "Mythic",
        "maxLevel": 20,
        "stageUnlock": 32,
        "baseCosts": [
          20,
          100,
          200
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.30% Ability Instacharge, +4 Max Stam",
        "valueCategory": "exp_utility"
      },
      {
        "id": "a0-poly-arch-card",
        "name": "Polychrome Archaeology Card Bonus (+15%)",
        "currency": "fragments",
        "priorityRank": 29,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Common (10,000)",
        "reason": "One-time cap upgrade.",
        "fragmentType": "Common",
        "maxLevel": 1,
        "stageUnlock": 34,
        "baseCosts": [
          10000,
          50000,
          100000
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+15% Polychrome Arch Card Bonus",
        "valueCategory": "fragment_income"
      },
      {
        "id": "a0-frag-gain-x125",
        "name": "Fragment Gain (1.25x)",
        "currency": "fragments",
        "priorityRank": 30,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Rare (9,000)",
        "reason": "One-time cap upgrade.",
        "fragmentType": "Rare",
        "maxLevel": 1,
        "stageUnlock": 36,
        "baseCosts": [
          9000,
          45000,
          90000
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "1.25x Fragment Gain",
        "valueCategory": "fragment_income"
      },
      {
        "id": "a0-stam-mod-gain-2",
        "name": "Stamina Mod Gain (+2)",
        "currency": "fragments",
        "priorityRank": 31,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Epic (8,000)",
        "reason": "One-time cap upgrade.",
        "fragmentType": "Epic",
        "maxLevel": 1,
        "stageUnlock": 38,
        "baseCosts": [
          8000,
          40000,
          80000
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+2 Stamina Mod Gain",
        "valueCategory": "stamina"
      },
      {
        "id": "a0-all-mod-chances",
        "name": "All Mod Chances (+1.50%)",
        "currency": "fragments",
        "priorityRank": 32,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Legendary (7,000)",
        "reason": "One-time cap upgrade.",
        "fragmentType": "Legendary",
        "maxLevel": 1,
        "stageUnlock": 40,
        "baseCosts": [
          7000,
          35000,
          70000
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+1.50% All Mod Chances",
        "valueCategory": "fragment_income"
      },
      {
        "id": "a0-exp-stat-caps",
        "name": "Exp Gain (2.00x) / All Stat Point Caps (+5)",
        "currency": "fragments",
        "priorityRank": 33,
        "minObelisk": 30,
        "phase": "early_fragments",
        "costNote": "Mythic (5,000)",
        "reason": "One-time cap upgrade.",
        "fragmentType": "Mythic",
        "maxLevel": 1,
        "stageUnlock": 42,
        "baseCosts": [
          5000,
          25000,
          50000
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "2.00x Exp Gain, +5 All Stat Point Caps",
        "valueCategory": "stat_points_cap"
      },
      {
        "id": "a1-stat-points",
        "name": "Stat Points (+1/lv)",
        "currency": "fragments",
        "priorityRank": 34,
        "minObelisk": 66,
        "phase": "ascension_1",
        "costNote": "Common (5x A0)",
        "reason": "A1 Stage 4.",
        "fragmentType": "Common",
        "maxLevel": 5,
        "stageUnlock": 4,
        "baseCosts": [
          null,
          7.25,
          14.5
        ],
        "costMult": 2.0,
        "costCap": null,
        "bonusPerLevel": "+1 Stat Point",
        "valueCategory": "stat_points_cap"
      },
      {
        "id": "a1-crosshair-fairies",
        "name": "Unlock Crosshair Fairies & Armor Pen",
        "currency": "fragments",
        "priorityRank": 35,
        "minObelisk": 66,
        "phase": "ascension_1",
        "costNote": "Rare (5x A0)",
        "reason": "A1 Stage 7.",
        "fragmentType": "Rare",
        "maxLevel": 15,
        "stageUnlock": 7,
        "baseCosts": [
          null,
          37.5,
          75
        ],
        "costMult": 1.35,
        "costCap": null,
        "bonusPerLevel": "[Lv 1: Crosshair Fairies], +3 Armor Pen",
        "valueCategory": "damage_crit"
      },
      {
        "id": "a1-all-mod-chances",
        "name": "All Mod Chances (+0.02%/lv)",
        "currency": "fragments",
        "priorityRank": 36,
        "minObelisk": 66,
        "phase": "ascension_1",
        "costNote": "Epic (5x A0)",
        "reason": "A1 Stage 12.",
        "fragmentType": "Epic",
        "maxLevel": 30,
        "stageUnlock": 12,
        "baseCosts": [
          null,
          175,
          350
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.02% All Mod Chances",
        "valueCategory": "fragment_income"
      },
      {
        "id": "a1-flat-dmg-enrage",
        "name": "Flat Damage & Enrage Cooldown",
        "currency": "fragments",
        "priorityRank": 37,
        "minObelisk": 66,
        "phase": "ascension_1",
        "costNote": "Legendary (225)",
        "reason": "A1 Stage 21.",
        "fragmentType": "Legendary",
        "maxLevel": 5,
        "stageUnlock": 21,
        "baseCosts": [
          null,
          225,
          450
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+3 Flat Dmg, -1s Enrage CD",
        "valueCategory": "damage_crit"
      },
      {
        "id": "a1-ultra-crit-stam",
        "name": "Ultra Crit Damage & Stamina Mod Chance",
        "currency": "fragments",
        "priorityRank": 38,
        "minObelisk": 66,
        "phase": "ascension_1",
        "costNote": "Mythic (175)",
        "reason": "A1 Stage 33.",
        "fragmentType": "Mythic",
        "maxLevel": 20,
        "stageUnlock": 33,
        "baseCosts": [
          null,
          175,
          350
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+2% Ultra Crit Dmg, +0.03% Stam Mod Ch.",
        "valueCategory": "damage_crit"
      },
      {
        "id": "a1-strength-buff",
        "name": "Strength Skill Buff: Dmg & Crit Dmg",
        "currency": "fragments",
        "priorityRank": 39,
        "minObelisk": 66,
        "phase": "ascension_1",
        "costNote": "Divine (10)",
        "reason": "A1 Stage 50.",
        "fragmentType": "Divine",
        "maxLevel": 1,
        "stageUnlock": 50,
        "baseCosts": [
          null,
          10,
          20
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+1% Dmg, +1% Crit Dmg per Str",
        "valueCategory": "stat_points_cap"
      },
      {
        "id": "a1-gold-crosshair",
        "name": "Gold Crosshair Ch. & Auto-Tap Ch.",
        "currency": "fragments",
        "priorityRank": 40,
        "minObelisk": 66,
        "phase": "ascension_1",
        "costNote": "Divine (7.5)",
        "reason": "A1 Stage 55.",
        "fragmentType": "Divine",
        "maxLevel": 5,
        "stageUnlock": 55,
        "baseCosts": [
          null,
          7.5,
          15
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+1% Gold Crosshair Ch., +1% Auto-Tap Ch.",
        "valueCategory": "stat_points_cap"
      },
      {
        "id": "a1-flat-dmg-ultra",
        "name": "Flat Damage & Ultra Crit Chance",
        "currency": "fragments",
        "priorityRank": 41,
        "minObelisk": 66,
        "phase": "ascension_1",
        "costNote": "Divine (12.5)",
        "reason": "A1 Stage 60.",
        "fragmentType": "Divine",
        "maxLevel": 5,
        "stageUnlock": 60,
        "baseCosts": [
          null,
          12.5,
          25
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+3 Flat Dmg, +0.50% Ultra Crit Ch.",
        "valueCategory": "damage_crit"
      },
      {
        "id": "a1-instacharge-stam",
        "name": "Ability Instacharge & Stamina Mod Ch.",
        "currency": "fragments",
        "priorityRank": 42,
        "minObelisk": 66,
        "phase": "ascension_1",
        "costNote": "Divine (25)",
        "reason": "A1 Stage 65.",
        "fragmentType": "Divine",
        "maxLevel": 25,
        "stageUnlock": 65,
        "baseCosts": [
          null,
          25,
          50
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.10% Instacharge, +0.10% Stam Mod Ch.",
        "valueCategory": "exp_utility"
      },
      {
        "id": "a1-dmg-exp",
        "name": "Damage & Archaeology Exp Gain",
        "currency": "fragments",
        "priorityRank": 43,
        "minObelisk": 66,
        "phase": "ascension_1",
        "costNote": "Divine (250, 2x)",
        "reason": "A1 Stage 70.",
        "fragmentType": "Divine",
        "maxLevel": 5,
        "stageUnlock": 70,
        "baseCosts": [
          null,
          250,
          500
        ],
        "costMult": 2.0,
        "costCap": null,
        "bonusPerLevel": "+10% Damage, +10% Arch Exp Gain",
        "valueCategory": "damage_crit"
      },
      {
        "id": "a1-super-crit-exp",
        "name": "Super Crit Damage & Exp Mod Gain",
        "currency": "fragments",
        "priorityRank": 44,
        "minObelisk": 66,
        "phase": "ascension_1",
        "costNote": "Legendary (375)",
        "reason": "A1 Stage 85.",
        "fragmentType": "Legendary",
        "maxLevel": 40,
        "stageUnlock": 85,
        "baseCosts": [
          null,
          375,
          750
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.50% Super Crit Dmg, +2% Exp Mod Gain",
        "valueCategory": "exp_utility"
      },
      {
        "id": "a1-max-stam-crosshair",
        "name": "Max Stamina & Crosshair Auto-Tap Ch.",
        "currency": "fragments",
        "priorityRank": 45,
        "minObelisk": 66,
        "phase": "ascension_1",
        "costNote": "Mythic (475)",
        "reason": "A1 Stage 90.",
        "fragmentType": "Mythic",
        "maxLevel": 50,
        "stageUnlock": 90,
        "baseCosts": [
          null,
          475,
          950
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.50% Max Stam, +0.20% Auto-Tap Ch.",
        "valueCategory": "stamina"
      },
      {
        "id": "a2-gleaming-chance",
        "name": "Gleaming Floor Chance (+0.10%/lv)",
        "currency": "fragments",
        "priorityRank": 46,
        "minObelisk": 66,
        "phase": "ascension_2",
        "costNote": "Common (10x A0)",
        "reason": "A2 Stage 8.",
        "fragmentType": "Common",
        "maxLevel": 30,
        "stageUnlock": 8,
        "baseCosts": [
          null,
          null,
          200
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.10% Gleaming Floor Chance",
        "valueCategory": "fragment_income"
      },
      {
        "id": "a2-ability-fairy",
        "name": "Unlock Ability Fairy & Loot Mod Gain",
        "currency": "fragments",
        "priorityRank": 47,
        "minObelisk": 66,
        "phase": "ascension_2",
        "costNote": "Rare (10x A0)",
        "reason": "A2 Stage 16.",
        "fragmentType": "Rare",
        "maxLevel": 30,
        "stageUnlock": 16,
        "baseCosts": [
          null,
          null,
          1000
        ],
        "costMult": 1.35,
        "costCap": null,
        "bonusPerLevel": "[Lv 1: Ability Fairy], +0.05x Loot Mod Gain",
        "valueCategory": "fragment_income"
      },
      {
        "id": "a2-buff-divinity",
        "name": "Buff Divinity: All Div Stats (+0.20/lv)",
        "currency": "fragments",
        "priorityRank": 48,
        "minObelisk": 66,
        "phase": "ascension_2",
        "costNote": "Epic (5,000)",
        "reason": "A2 Stage 23.",
        "fragmentType": "Epic",
        "maxLevel": 5,
        "stageUnlock": 23,
        "baseCosts": [
          null,
          null,
          5000
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.20 All Divinity Stats",
        "valueCategory": "stat_points_cap"
      },
      {
        "id": "a2-gleaming-multi",
        "name": "Gleaming Floor Multi (+3%/lv)",
        "currency": "fragments",
        "priorityRank": 49,
        "minObelisk": 66,
        "phase": "ascension_2",
        "costNote": "Legendary (2,500)",
        "reason": "A2 Stage 45. Stop at Lv 15 (trap to max).",
        "fragmentType": "Legendary",
        "maxLevel": 30,
        "stageUnlock": 45,
        "baseCosts": [
          null,
          null,
          2500
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+3% Gleaming Floor Multi",
        "valueCategory": "fragment_income"
      },
      {
        "id": "a2-corruption-buff",
        "name": "Corruption Buff: Damage & Speed Mod",
        "currency": "fragments",
        "priorityRank": 50,
        "minObelisk": 66,
        "phase": "ascension_2",
        "costNote": "Mythic (8,000)",
        "reason": "A2 Stage 72. Key A2 push upgrade.",
        "fragmentType": "Mythic",
        "maxLevel": 10,
        "stageUnlock": 72,
        "baseCosts": [
          null,
          null,
          8000
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+0.2% Dmg, +0.1% Speed Mod per Corr",
        "valueCategory": "damage_crit"
      },
      {
        "id": "a2-all-mod-multis",
        "name": "All Mod Multis (+2%/lv)",
        "currency": "fragments",
        "priorityRank": 51,
        "minObelisk": 66,
        "phase": "ascension_2",
        "costNote": "Divine (7,500)",
        "reason": "A2 Stage 92.",
        "fragmentType": "Divine",
        "maxLevel": 10,
        "stageUnlock": 92,
        "baseCosts": [
          null,
          null,
          7500
        ],
        "costMult": 1.2,
        "costCap": null,
        "bonusPerLevel": "+2% All Mod Multis",
        "valueCategory": "fragment_income"
      }
    ],
    "idols": [
      {
        "index": 0,
        "id": "athena",
        "name": "Athena",
        "rarity": "Common",
        "maxLevel": 500,
        "priorityRank": 12,
        "minObelisk": 30,
        "targetLevel": 500,
        "reason": "Apple +1% Exp; Primal Meat +0.05% Super Star Spawn Rate."
      },
      {
        "index": 1,
        "id": "cassandra",
        "name": "Cassandra",
        "rarity": "Common",
        "maxLevel": 150,
        "priorityRank": 15,
        "minObelisk": 30,
        "targetLevel": 150,
        "reason": "Rock Cake gives Bomb Super & Ultra Crit Chance +0.10%."
      },
      {
        "index": 2,
        "id": "demeter",
        "name": "Demeter",
        "rarity": "Common",
        "maxLevel": 100,
        "priorityRank": 16,
        "minObelisk": 30,
        "targetLevel": 100,
        "reason": "Strawberries increase Golden Vein Multi by 2%."
      },
      {
        "index": 3,
        "id": "eros",
        "name": "Eros",
        "rarity": "Common",
        "maxLevel": 50,
        "priorityRank": 14,
        "minObelisk": 30,
        "targetLevel": 50,
        "reason": "Bread increases Lootbug Spawn Rate by +0.40%."
      },
      {
        "index": 4,
        "id": "hera",
        "name": "Hera",
        "rarity": "Common",
        "maxLevel": 3,
        "priorityRank": 6,
        "minObelisk": 35,
        "targetLevel": 3,
        "reason": "Contract Upgrade Cap +1."
      },
      {
        "index": 5,
        "id": "apollo",
        "name": "Apollo",
        "rarity": "Rare",
        "maxLevel": 500,
        "priorityRank": 13,
        "minObelisk": 30,
        "targetLevel": 500,
        "reason": "Transmuter Bomb Multi +0.20x (helps Plat Strat)."
      },
      {
        "index": 6,
        "id": "iris",
        "name": "Iris",
        "rarity": "Rare",
        "maxLevel": 100,
        "priorityRank": 11,
        "minObelisk": 30,
        "targetLevel": 100,
        "reason": "Eye of Newt gives +0.25% Golden Floor Multi (helps Plat Strat)."
      },
      {
        "index": 7,
        "id": "minos",
        "name": "Minos",
        "rarity": "Rare",
        "maxLevel": 5,
        "priorityRank": 1,
        "minObelisk": 30,
        "targetLevel": 5,
        "reason": "Gem Upgrade Cap +1 (Lv 5 needed for Chests x13; A0 Lv 55 break priority)."
      },
      {
        "index": 8,
        "id": "leto",
        "name": "Leto",
        "rarity": "Rare",
        "maxLevel": 10,
        "priorityRank": 17,
        "minObelisk": 30,
        "targetLevel": 10,
        "reason": "Pet Skin Level Up Chance +1%."
      },
      {
        "index": 9,
        "id": "poseidon",
        "name": "Poseidon",
        "rarity": "Rare",
        "maxLevel": 20,
        "priorityRank": 3,
        "minObelisk": 37,
        "targetLevel": 20,
        "reason": "Pike gives +0.25 Fishing Drone Base Power (+166% with Poly Guppy)."
      },
      {
        "index": 10,
        "id": "pandora",
        "name": "Pandora",
        "rarity": "Epic",
        "maxLevel": 500,
        "priorityRank": 18,
        "minObelisk": 30,
        "targetLevel": 500,
        "reason": "Star Supernova Multi +0.50%."
      },
      {
        "index": 11,
        "id": "cephalus",
        "name": "Cephalus",
        "rarity": "Epic",
        "maxLevel": 100,
        "priorityRank": 19,
        "minObelisk": 30,
        "targetLevel": 100,
        "reason": "Banana Coffee gives +0.10% Game Speed."
      },
      {
        "index": 12,
        "id": "dionysus",
        "name": "Dionysus",
        "rarity": "Epic",
        "maxLevel": 5,
        "priorityRank": 2,
        "minObelisk": 37,
        "targetLevel": 5,
        "reason": "Coal Upgrade Cap +1; Drone Grade Cap +1 (A0 Lv 55 break priority)."
      },
      {
        "index": 13,
        "id": "andromeda",
        "name": "Andromeda",
        "rarity": "Legendary",
        "maxLevel": 300,
        "priorityRank": 20,
        "minObelisk": 30,
        "targetLevel": 300,
        "reason": "Polychrome Bar Cards give +0.05x Bar Bonus."
      },
      {
        "index": 14,
        "id": "nyx",
        "name": "Nyx",
        "rarity": "Legendary",
        "maxLevel": 20,
        "priorityRank": 4,
        "minObelisk": 35,
        "targetLevel": 20,
        "reason": "Void Drone Grade Cap +1 (helps reach Grade 15 Void for Dionysus)."
      },
      {
        "index": 15,
        "id": "castor",
        "name": "Castor",
        "rarity": "Legendary",
        "maxLevel": 5,
        "priorityRank": 7,
        "minObelisk": 35,
        "targetLevel": 5,
        "reason": "Aqua Star Cap +2; Cancer Star Cap +2."
      },
      {
        "index": 16,
        "id": "zeus",
        "name": "Zeus",
        "rarity": "Mythic",
        "maxLevel": 150,
        "priorityRank": 21,
        "minObelisk": 30,
        "targetLevel": 150,
        "reason": "Legendary Vein & Star, Mythic Pet & Supernova Relic Caps +1."
      },
      {
        "index": 17,
        "id": "atlas",
        "name": "Atlas",
        "rarity": "Mythic",
        "maxLevel": 10,
        "priorityRank": 8,
        "minObelisk": 42,
        "targetLevel": 10,
        "reason": "Orion Star Cap +1; Hercules Star Cap +1."
      },
      {
        "index": 18,
        "id": "xanthe",
        "name": "Xanthe",
        "rarity": "Mythic",
        "maxLevel": 5,
        "priorityRank": 9,
        "minObelisk": 42,
        "targetLevel": 5,
        "reason": "Starfish Pet Cap +1; Dino Pet Cap +1."
      },
      {
        "index": 19,
        "id": "astraeus",
        "name": "Astraeus",
        "rarity": "Common",
        "maxLevel": 1100,
        "priorityRank": 22,
        "minObelisk": 46,
        "targetLevel": 500,
        "reason": "Star Supernova Multi +0.05%; Fishing Double Tick Chance +0.03%."
      },
      {
        "index": 20,
        "id": "aphrodite",
        "name": "Aphrodite",
        "rarity": "Legendary",
        "maxLevel": 1860,
        "priorityRank": 10,
        "minObelisk": 52,
        "targetLevel": 400,
        "reason": "Rainbow Lollipop Effect 1.002x (~400 before Dino Quest build)."
      },
      {
        "index": 21,
        "id": "talos",
        "name": "Talos",
        "rarity": "Epic",
        "maxLevel": 750,
        "priorityRank": 5,
        "minObelisk": 50,
        "targetLevel": 600,
        "reason": "Drone Exp Gain +0.05%; Coal Capacity +50 (~600 needed for Infernal Drones)."
      },
      {
        "index": 22,
        "id": "chione",
        "name": "Chione",
        "rarity": "Rare",
        "maxLevel": 900,
        "priorityRank": 23,
        "minObelisk": 48,
        "targetLevel": 300,
        "reason": "Ice Cream gives +0.10% Vein Income Multiplier."
      },
      {
        "index": 23,
        "id": "tethys",
        "name": "Tethys",
        "rarity": "Mythic",
        "maxLevel": 860,
        "priorityRank": 24,
        "minObelisk": 54,
        "targetLevel": 500,
        "reason": "Tier 2 Dock Power +0.05%; Drone Power Multi +0.05%; Super Shiny Multi +0.05%."
      },
      {
        "index": 24,
        "id": "hestia",
        "name": "Hestia",
        "rarity": "Common",
        "maxLevel": 3000,
        "priorityRank": 25,
        "minObelisk": 66,
        "targetLevel": 1500,
        "reason": "Unlocks Infernal Misc Cards; Fragment Gain +0.01% (A1)."
      },
      {
        "index": 25,
        "id": "hermes",
        "name": "Hermes",
        "rarity": "Common",
        "maxLevel": 1000,
        "priorityRank": 31,
        "minObelisk": 66,
        "targetLevel": 1000,
        "reason": "Contract Upgrade Cap +1; 10x Contract Chance +0.005% (A2)."
      },
      {
        "index": 26,
        "id": "ares",
        "name": "Ares",
        "rarity": "Rare",
        "maxLevel": 5000,
        "priorityRank": 26,
        "minObelisk": 66,
        "targetLevel": 1000,
        "reason": "Fishing Drones +50; Fishing Drone Power +0.010% (A1)."
      },
      {
        "index": 27,
        "id": "theseus",
        "name": "Theseus",
        "rarity": "Rare",
        "maxLevel": 3000,
        "priorityRank": 32,
        "minObelisk": 66,
        "targetLevel": 1000,
        "reason": "Banked Lootbug Cap +15; Lootbug Loot Multi +0.01% (A2)."
      },
      {
        "index": 28,
        "id": "hephaestus",
        "name": "Hephaestus",
        "rarity": "Epic",
        "maxLevel": 3000,
        "priorityRank": 27,
        "minObelisk": 66,
        "targetLevel": 1000,
        "reason": "Fuel Coal Cost -10; Drone Juice gives Coal Production +0.015% (A1)."
      },
      {
        "index": 29,
        "id": "mnemosyne",
        "name": "Mnemosyne",
        "rarity": "Epic",
        "maxLevel": 5000,
        "priorityRank": 33,
        "minObelisk": 66,
        "targetLevel": 1000,
        "reason": "Prism Drone Grade Cap +5; Prismatic Multi +0.01% (A2)."
      },
      {
        "index": 30,
        "id": "hyperion",
        "name": "Hyperion",
        "rarity": "Legendary",
        "maxLevel": 2500,
        "priorityRank": 28,
        "minObelisk": 66,
        "targetLevel": 1000,
        "reason": "Draco Star Cap +10; Star Supergiant Multi +0.015% (A1, req BH18)."
      },
      {
        "index": 31,
        "id": "themis",
        "name": "Themis",
        "rarity": "Legendary",
        "maxLevel": 5000,
        "priorityRank": 34,
        "minObelisk": 66,
        "targetLevel": 1000,
        "reason": "Void Portal Chance +10%; Golden Void Portal Multi +0.01% (A2)."
      },
      {
        "index": 32,
        "id": "cronus",
        "name": "Cronus",
        "rarity": "Mythic",
        "maxLevel": 2000,
        "priorityRank": 29,
        "minObelisk": 66,
        "targetLevel": 1000,
        "reason": "Rainbow Void Portal Multi +20%; Rainbow Void Portal Chance +0.005% (A1)."
      },
      {
        "index": 33,
        "id": "charon",
        "name": "Charon",
        "rarity": "Mythic",
        "maxLevel": 3000,
        "priorityRank": 35,
        "minObelisk": 66,
        "targetLevel": 1000,
        "reason": "Ultra Stonks Chance +1%; Super Stonks Multi +0.01% (A2)."
      },
      {
        "index": 34,
        "id": "hades",
        "name": "Hades",
        "rarity": "Divine",
        "maxLevel": 6666,
        "priorityRank": 30,
        "minObelisk": 66,
        "targetLevel": 1000,
        "reason": "Unlocks Infernal Arch Cards; Infernal Card Bonus +0.0045% (A1)."
      },
      {
        "index": 35,
        "id": "prometheus",
        "name": "Prometheus",
        "rarity": "Divine",
        "maxLevel": 1000,
        "priorityRank": 36,
        "minObelisk": 66,
        "targetLevel": 1000,
        "reason": "All Radiant Star Chances +3%; All Radiant Star Multis +0.125% (A2)."
      },
      {
        "index": 36,
        "id": "sisyphus",
        "name": "Sisyphus",
        "rarity": "Divine",
        "maxLevel": 7777,
        "priorityRank": 37,
        "minObelisk": 66,
        "targetLevel": 1000,
        "reason": "Big Lootfrog Chance +1%; Galactic Floor Chance +0.003%; Ultra Stonks +0.0002% (A2, index 36 in example.json)."
      }
    ],
    "builds": [
      {
        "id": "a0-luck-farm",
        "ascension": 0,
        "goal": "farm",
        "goals": [
          "farm",
          "xp"
        ],
        "goalLabel": "Frag & XP Farm",
        "stageRange": "Arch Lv 35–99",
        "name": "Luck Setup (Frag & XP Farm)",
        "defaultForPhase": [
          "early_fragments",
          "post_plat_gems"
        ],
        "featured": true,
        "stats": [
          "Max Luck (25)",
          "Rest Strength"
        ],
        "tip": "Highest fragments & XP/sec. Skip Agility when farming — longer runs reduce frags/sec."
      },
      {
        "id": "a0-agility-push",
        "ascension": 0,
        "goal": "push",
        "goalLabel": "Stage Push",
        "stageRange": "Arch Lv 35–49",
        "name": "Agility Setup (Early Stage Push)",
        "featured": true,
        "stats": [
          "Strength -> Next Dirt/Block Breakpoint (not 0 Str)",
          "Rest Agility"
        ],
        "tip": "Don't leave Strength at 0 even once T1 Dirt (90–100 HP) is 1-hit at base damage: put a few points into Strength to hit the next hits-to-kill breakpoint on T2 Dirt (270–300 HP for 1-hit / 135–150 for 2-hit) or T3 Dirt (810–900 HP: 405–450 for 2-hit / 270–300 for 3-hit) and Common blocks — saving 1 Stamina per block pushes further than putting those points in Agility. Respec back to Luck Setup after pushing."
      },
      {
        "id": "a0-start",
        "ascension": 0,
        "goal": "start",
        "goalLabel": "Early Start",
        "stageRange": "Arch Lv 1–25",
        "name": "Early Start (1-Hit Dirt)",
        "featured": false,
        "stats": [
          "Strength -> 90 Dmg",
          "Rest Agility"
        ],
        "tip": "Hit 90–100 Damage to 1-shot Tier 1 Dirt blocks, then move Strength to the next T2 Dirt breakpoint (135–150 for 2-hit / 270–300 for 1-hit) rather than dropping Strength to 0, putting leftover points in Agility to push stages."
      },
      {
        "id": "a0-early-mid",
        "ascension": 0,
        "goal": "start",
        "goalLabel": "Early-Mid",
        "stageRange": "Arch Lv 25–35",
        "name": "Early-Mid Luck Transition",
        "featured": false,
        "stats": [
          "Max Luck (25)",
          "50/50 Strength & Agility"
        ],
        "tip": "Once you reach Lv 25+, max Luck first while keeping 90–100 damage to 1-hit dirt."
      },
      {
        "id": "a0-mod-luck-push",
        "ascension": 0,
        "goal": "push",
        "goalLabel": "Stage Push",
        "stageRange": "Arch Lv 50–59",
        "name": "Modified Luck (Mid Stage Push)",
        "featured": false,
        "stats": [
          "Max Luck (25)",
          "50/50 Strength & Agility"
        ],
        "tip": "With stamina from other sources, split Strength & Agility evenly to push stages while keeping fragment gain."
      },
      {
        "id": "a0-high-push",
        "ascension": 0,
        "goal": "push",
        "goalLabel": "Stage Push",
        "stageRange": "Arch Lv 60–99",
        "name": "Pure Luck/Str (High Stage Push)",
        "featured": false,
        "stats": [
          "Max Luck (25)",
          "Rest Strength"
        ],
        "tip": "RNG-heavy, but beats Agility for peak Highest Stage at Lv 60+ (target Stage 115 for Dino Quest & A1)."
      },
      {
        "id": "a0-cap-100",
        "ascension": 0,
        "goal": "farm",
        "goalLabel": "Cap Farm",
        "stageRange": "Arch Lv 100 / Stage 100",
        "name": "Stage 100 Cap Farm",
        "featured": false,
        "stats": [
          "Max Luck (25)",
          "Max Perception (25)",
          "Rest Strength"
        ],
        "tip": "Avoids overshooting Stage 100 where block HP jumps without extra rewards until reliably hitting Stage 115+."
      },
      {
        "id": "a1-frag-farm",
        "ascension": 1,
        "goal": "farm",
        "goalLabel": "Frag Farm",
        "stageRange": "A1 Stage 100+",
        "name": "A1 Frag Farming Build",
        "defaultForPhase": [
          "ascension_1"
        ],
        "featured": true,
        "stats": [
          "Strength 30",
          "Max Luck",
          "Max Perception",
          "Rest Str or Divinity"
        ],
        "tip": "Maximizes frags/sec (avoid Agility — shorter runs farm faster; hits Stage 100+ for Divine frags). Put leftovers in Intellect for extra XP."
      },
      {
        "id": "a1-max-stage",
        "ascension": 1,
        "goal": "push",
        "goalLabel": "Stage Push",
        "stageRange": "A1 Stage Push",
        "name": "A1 Max Stage Build",
        "featured": true,
        "stats": [
          "1. Max Divinity",
          "2. Max Luck",
          "3. Max Strength",
          "Rest Perception"
        ],
        "tip": "Fill in exact order to maximize peak stage and unlock Divine block tiers."
      },
      {
        "id": "a1-xp-farm",
        "ascension": 1,
        "goal": "xp",
        "goalLabel": "XP Farm",
        "stageRange": "A1 Leveling",
        "name": "A1 Experience Build",
        "featured": true,
        "stats": [
          "Strength 30",
          "Max Luck",
          "Max Intellect",
          "Rest Perception"
        ],
        "tip": "Fastest Archaeology leveling in Ascension 1; leftover points in Perception for bonus fragments."
      },
      {
        "id": "a1-start",
        "ascension": 1,
        "goal": "start",
        "goalLabel": "Early Start",
        "stageRange": "A1 Lv 1–65+",
        "name": "A1 Starting Out -> Lv 65+",
        "featured": false,
        "stats": [
          "Early: Divinity -> Strength",
          "Max Luck",
          "Lv 65+: Str 30 -> Divinity"
        ],
        "tip": "Use Divinity early for flat damage, move to Strength once Strength buffs are bought; at Lv 65+ (Super/Ultra Crits), keep ~30 Strength and dump into Divinity."
      },
      {
        "id": "a2-corruption-farm",
        "ascension": 2,
        "goal": "farm",
        "goals": [
          "farm",
          "xp"
        ],
        "goalLabel": "Frag Farm",
        "stageRange": "A2 Stage 100–150",
        "name": "A2 Corruption Frag Farm",
        "defaultForPhase": [
          "ascension_2"
        ],
        "featured": true,
        "stats": [
          "Max Corruption",
          "Max Luck",
          "Max Perception",
          "Str 30 / Divinity"
        ],
        "tip": "Corruption trades -2% Max Stamina/lv for +6% Damage & +1% All Mod Multis — shorter, higher-mult runs boost frags/sec."
      },
      {
        "id": "a2-stage-push",
        "ascension": 2,
        "goal": "push",
        "goalLabel": "Stage Push",
        "stageRange": "A2 Stage 150+",
        "name": "A2 Max Stage Push",
        "featured": true,
        "stats": [
          "Max Divinity",
          "Max Luck",
          "Max Corruption",
          "Rest Strength"
        ],
        "tip": "Push toward Tier 4 blocks (Stages 81–150+) for Divine & Mythic fragments; trim Corruption if stamina ends runs too early."
      }
    ]
  },
  "fishing": {
    "sourceUrl": "https://shminer.miraheze.org/wiki/Fishing",
    "unlockObelisk": 37,
    "docks": [
      {
        "dock": 0,
        "name": "Lake (T1)",
        "minObelisk": 37,
        "legendaryIndex": 0,
        "legendaryName": "Rainbow Trout"
      },
      {
        "dock": 1,
        "name": "Desert (T1)",
        "minObelisk": 37,
        "legendaryIndex": 1,
        "legendaryName": "Dune's Eelworm"
      },
      {
        "dock": 2,
        "name": "Tundra (T1)",
        "minObelisk": 37,
        "legendaryIndex": 2,
        "legendaryName": "Glacial Shellstealer"
      },
      {
        "dock": 3,
        "name": "Ocean (T1)",
        "minObelisk": 37,
        "legendaryIndex": 3,
        "legendaryName": "Megalodon"
      },
      {
        "dock": 4,
        "name": "Nuclear (T1)",
        "minObelisk": 37,
        "legendaryIndex": 4,
        "legendaryName": "Radioactive Slug"
      },
      {
        "dock": 5,
        "name": "Abyss (T1)",
        "minObelisk": 37,
        "legendaryIndex": 5,
        "legendaryName": "Cthulhu"
      },
      {
        "dock": 6,
        "name": "Cave (T2)",
        "minObelisk": 62,
        "legendaryIndex": 6,
        "legendaryName": "Glimmering Geoduck"
      },
      {
        "dock": 7,
        "name": "Volcano (T2)",
        "minObelisk": 62,
        "legendaryIndex": 7,
        "legendaryName": "Laviathan"
      },
      {
        "dock": 8,
        "name": "Sky (T2)",
        "minObelisk": 62,
        "legendaryIndex": 8,
        "legendaryName": "Storm Serpent"
      },
      {
        "dock": 9,
        "name": "Solaris (T2)",
        "minObelisk": 62,
        "legendaryIndex": 9,
        "legendaryName": "Melting Gibbous"
      },
      {
        "dock": 10,
        "name": "Galaxy (T2)",
        "minObelisk": 62,
        "legendaryIndex": 10,
        "legendaryName": "Blackened Basker"
      }
    ],
    "upgrades": [
      {
        "index": 0,
        "id": "fishing-rod",
        "name": "Fishing Rod",
        "dock": 0,
        "maxLevel": 60,
        "priorityRank": 1,
        "costNote": "Base 10 Guppy, 1.23x",
        "effect": "x1.16 rod power",
        "reason": "Core catch chance; push Lv 50 in W3."
      },
      {
        "index": 1,
        "id": "fishing-drone-1",
        "name": "Fishing Drone (+1)",
        "dock": 0,
        "maxLevel": 50,
        "priorityRank": 2,
        "costNote": "Base 12 Bass, 1.22x",
        "effect": "+1 drone",
        "reason": "Core passive catches."
      },
      {
        "index": 2,
        "id": "upgrade-boat",
        "name": "Upgrade Boat",
        "dock": 0,
        "maxLevel": 5,
        "priorityRank": 3,
        "costNote": "Base 15 Golden Trout, 3.00x",
        "effect": "+1 T1 Boat",
        "reason": "Unlocks Docks 2-6."
      },
      {
        "index": 3,
        "id": "tick-speed",
        "name": "Tick Speed",
        "dock": 1,
        "maxLevel": 40,
        "priorityRank": 4,
        "costNote": "Base 40 Bass, 1.24x",
        "effect": "+0.50s reduction",
        "reason": "Faster ticks across all docks."
      },
      {
        "index": 4,
        "id": "fish-multiplier",
        "name": "Fish Multiplier",
        "dock": 1,
        "maxLevel": 30,
        "priorityRank": 5,
        "costNote": "Base 55 Guppy, 1.25x",
        "effect": "+0.03x fish gain",
        "reason": "More fish per catch."
      },
      {
        "index": 5,
        "id": "fishing-rod-power-multi",
        "name": "Fishing Rod Power Multi",
        "dock": 2,
        "maxLevel": 20,
        "priorityRank": 6,
        "costNote": "Base 75 Sandscale Carp, 1.30x",
        "effect": "+0.04x rod power",
        "reason": "Scales rod power."
      },
      {
        "index": 6,
        "id": "drone-multiplier",
        "name": "Drone Multiplier",
        "dock": 2,
        "maxLevel": 20,
        "priorityRank": 7,
        "costNote": "Base 95 Armored Roller, 1.30x",
        "effect": "+0.06x drone power",
        "reason": "Scales drone power."
      },
      {
        "index": 7,
        "id": "double-tick-chance",
        "name": "Double Tick Chance",
        "dock": 3,
        "maxLevel": 30,
        "priorityRank": 8,
        "costNote": "Base 125 Snow-bellied Swarmer, 1.22x",
        "effect": "+0.50% Double Tick",
        "reason": "Extra tick procs."
      },
      {
        "index": 8,
        "id": "fishing-drone-2",
        "name": "Fishing Drone (+2)",
        "dock": 3,
        "maxLevel": 30,
        "priorityRank": 9,
        "costNote": "Base 145 Guppy, 1.22x",
        "effect": "+2 drones",
        "reason": "More drones."
      },
      {
        "index": 9,
        "id": "shiny-fish-chance",
        "name": "Shiny Fish Chance",
        "dock": 4,
        "maxLevel": 25,
        "priorityRank": 10,
        "costNote": "Base 175 Catfish, 1.23x",
        "effect": "+0.50% Shiny Chance",
        "reason": "Shiny fish multiplier."
      },
      {
        "index": 10,
        "id": "drone-base-power",
        "name": "Drone Base Power",
        "dock": 4,
        "maxLevel": 30,
        "priorityRank": 11,
        "costNote": "Base 205 Guppy, 1.20x",
        "effect": "+0.25 base power",
        "reason": "Scales with Poseidon Idol."
      },
      {
        "index": 11,
        "id": "triple-tick-chance",
        "name": "Triple Tick Chance",
        "dock": 4,
        "maxLevel": 25,
        "priorityRank": 12,
        "costNote": "Base 245 Golden Trout, 1.23x",
        "effect": "+0.35% Triple Tick",
        "reason": "Extra tick procs."
      },
      {
        "index": 12,
        "id": "upgrade-tier-2-boat",
        "name": "Upgrade Tier 2 Boat",
        "dock": 5,
        "maxLevel": 5,
        "priorityRank": 13,
        "costNote": "Base 2M Wreckshell Pilferer, 1.50x",
        "effect": "+1 T2 Boat",
        "reason": "Use 2/3 Notice Lock on Wreckshell Pilferer for Lv 1."
      },
      {
        "index": 13,
        "id": "shiny-multiplier",
        "name": "Shiny Multiplier",
        "dock": 6,
        "maxLevel": 20,
        "priorityRank": 14,
        "costNote": "Base 215k Stonescale Carp, 1.20x",
        "effect": "+0.05x Shiny Multi",
        "reason": "T2 fish scaling."
      },
      {
        "index": 14,
        "id": "tier-2-dock-power",
        "name": "Tier 2 Dock Power",
        "dock": 7,
        "maxLevel": 20,
        "priorityRank": 15,
        "costNote": "Base 325k Molten Archerfish, 1.20x",
        "effect": "+0.05x T2 Dock Power",
        "reason": "T2 catch rate."
      },
      {
        "index": 15,
        "id": "super-shiny-chance",
        "name": "Super Shiny Chance",
        "dock": 8,
        "maxLevel": 20,
        "priorityRank": 16,
        "costNote": "Base 475k Sunglazed Flying Fish, 1.20x",
        "effect": "+1% Super Shiny",
        "reason": "T2 fish scaling."
      },
      {
        "index": 16,
        "id": "poly-card-multi",
        "name": "Poly Card Multi",
        "dock": 9,
        "maxLevel": 25,
        "priorityRank": 17,
        "costNote": "Base 625k Lanternfish Comet, 1.20x",
        "effect": "+0.08x Poly Card Multi",
        "reason": "T2 card scaling."
      },
      {
        "index": 17,
        "id": "drone-cloner",
        "name": "Drone Cloner",
        "dock": 10,
        "maxLevel": 30,
        "priorityRank": 18,
        "costNote": "Base 850k Lanternfish Comet, 1.20x",
        "effect": "+0.05x total drones",
        "reason": "Endgame drone multiplier."
      }
    ],
    "enhancements": [
      {
        "index": 0,
        "id": "enh-fish-multiplier",
        "name": "Fish Multiplier",
        "maxLevel": 255,
        "priorityRank": 1,
        "effect": "+0.05x (500 + 500*lv, cap 99,999)",
        "reason": "Core fish gain."
      },
      {
        "index": 1,
        "id": "enh-fishing-drone",
        "name": "Fishing Drone (+1)",
        "maxLevel": 25,
        "priorityRank": 2,
        "effect": "+1 drone (500 + 750*lv)",
        "reason": "Early drone count."
      },
      {
        "index": 2,
        "id": "enh-rod-power-multi",
        "name": "Fishing Rod Power Multi",
        "maxLevel": 20,
        "priorityRank": 3,
        "effect": "+0.05x (750 + 850*lv)",
        "reason": "Core catch chance."
      },
      {
        "index": 3,
        "id": "enh-tick-speed",
        "name": "Tick Speed",
        "maxLevel": 20,
        "priorityRank": 4,
        "effect": "-0.5s (750 + 1,000*lv)",
        "reason": "Faster ticks."
      },
      {
        "index": 4,
        "id": "enh-drone-multiplier",
        "name": "Drone Multiplier",
        "maxLevel": 25,
        "priorityRank": 5,
        "effect": "+0.08x (850 + 1,150*lv)",
        "reason": "Drone power."
      },
      {
        "index": 5,
        "id": "enh-token-multiplier",
        "name": "Token Multiplier",
        "maxLevel": 20,
        "priorityRank": 6,
        "effect": "+0.05x retroactive (950 + 1,250*lv)",
        "reason": "Helps remove W3 -30% speed debuff."
      },
      {
        "index": 6,
        "id": "enh-double-tick",
        "name": "Double Tick Chance",
        "maxLevel": 20,
        "priorityRank": 7,
        "effect": "+0.5% (1,050 + 1,450*lv)",
        "reason": "More ticks."
      },
      {
        "index": 7,
        "id": "enh-tiny-notice",
        "name": "Tiny Notice Chance",
        "maxLevel": 20,
        "priorityRank": 8,
        "effect": "+0.5% (-90% fish req) (1,125 + 1,750*lv)",
        "reason": "Easier notices."
      },
      {
        "index": 8,
        "id": "enh-shiny-multi",
        "name": "Shiny Multiplier",
        "maxLevel": 20,
        "priorityRank": 9,
        "effect": "+0.05x (1,325 + 1,950*lv)",
        "reason": "More fish."
      },
      {
        "index": 9,
        "id": "enh-fishing-drone-3",
        "name": "Fishing Drone (+3)",
        "maxLevel": 20,
        "priorityRank": 10,
        "effect": "+3 drones (1,775 + 2,450*lv)",
        "reason": "Big drone jump at Boat 5."
      },
      {
        "index": 10,
        "id": "enh-t2-dock-ticks",
        "name": "Tier 2 Dock Ticks",
        "maxLevel": 10,
        "priorityRank": 11,
        "effect": "-1 tick req (5,000 + 15,000*lv)",
        "reason": "Speeds up T2 docks."
      },
      {
        "index": 11,
        "id": "enh-triple-tick",
        "name": "Triple Tick Chance",
        "maxLevel": 20,
        "priorityRank": 12,
        "effect": "+0.4% (3,475 + 4,450*lv)",
        "reason": "T2 tick speed."
      },
      {
        "index": 12,
        "id": "enh-super-shiny-multi",
        "name": "Super Shiny Multi",
        "maxLevel": 20,
        "priorityRank": 13,
        "effect": "+0.15x (4,250 + 5,550*lv)",
        "reason": "T2 fish gain."
      },
      {
        "index": 13,
        "id": "enh-t2-dock-power",
        "name": "Tier 2 Dock Power",
        "maxLevel": 20,
        "priorityRank": 14,
        "effect": "+0.05x (4,950 + 7,550*lv)",
        "reason": "T2 catch chance."
      },
      {
        "index": 14,
        "id": "enh-poly-card-multi",
        "name": "Poly Card Multi",
        "maxLevel": 20,
        "priorityRank": 15,
        "effect": "+0.10x (6,250 + 9,550*lv)",
        "reason": "T2 endgame scaling."
      }
    ],
    "tributes": [
      {
        "index": 0,
        "name": "Rainbow Trout",
        "dock": 0,
        "maxRank": 3,
        "priorityRank": 1,
        "effect": "T1: Leprechaun Cap +3, Rainbow Floor Multi 1.15x. T2: Mr Nibbles Cap +3, All Floor Multis 1.10x."
      },
      {
        "index": 1,
        "name": "Dune's Eelworm",
        "dock": 1,
        "maxRank": 3,
        "priorityRank": 2,
        "effect": "T1: Golden Void Portal Chance 5%, Hercules & Draco Cap +3. T2: Elixir Buff Crit Chance +10% (3x duration), Golden Void Portal Multi 1.50x."
      },
      {
        "index": 2,
        "name": "Glacial Shellstealer",
        "dock": 2,
        "maxRank": 3,
        "priorityRank": 6,
        "effect": "T1: Gleaming Vein Chance +5%, Totem Cap +5. T2: Gleaming Vein Multi +10x, Void Drone Grade Cap +15. (Skip initially unless vein-starved.)"
      },
      {
        "index": 3,
        "name": "Megalodon",
        "dock": 3,
        "maxRank": 3,
        "priorityRank": 4,
        "effect": "T1: Cancer Cap +10, Triple Star Chance +5%, Galactic Floor Multi 1.15x. T2: All Supernova Multis 1.25x, Super Star 10x Chance +5%."
      },
      {
        "index": 4,
        "name": "Radioactive Slug",
        "dock": 4,
        "maxRank": 3,
        "priorityRank": 5,
        "effect": "T1: All Bomb Crit Multis 2.00x, Workshop Cap +3. T2: Unlock Golden Plenty Bomb."
      },
      {
        "index": 5,
        "name": "Cthulhu",
        "dock": 5,
        "maxRank": 3,
        "priorityRank": 3,
        "effect": "T1: All Dock Ticks Reqs -10%, Super Shiny Multi +3x. T2: Unlock +1 Mining Drone (4th Drone — top priority!)."
      },
      {
        "index": 6,
        "name": "Glimmering Geoduck",
        "dock": 6,
        "maxRank": 3,
        "priorityRank": 7,
        "effect": "T1: Fragment Gain/Mythic Chest +0.25%, Poly Star Card Multi 1.25x. T2: Unlock Golden Gem Bomb, Poly Ore Card Multi 1.30x."
      },
      {
        "index": 7,
        "name": "Laviathan",
        "dock": 7,
        "maxRank": 3,
        "priorityRank": 8,
        "effect": "T1: Unlock Infernal Ore & Bar Cards. T2: Unlock Infernal Fish & Legendary Fish Cards."
      },
      {
        "index": 8,
        "name": "Storm Serpent",
        "dock": 8,
        "maxRank": 3,
        "priorityRank": 9,
        "effect": "T1: Unlock Golden Exp Bomb, Crab Cap +5, Lootbug Banked Cap +10. T2: Unlock Golden Eye of Newt, Cetus Cap +10, Lootbug Loot Multi 1.20x."
      },
      {
        "index": 9,
        "name": "Melting Gibbous",
        "dock": 9,
        "maxRank": 3,
        "priorityRank": 10,
        "effect": "T1: All Star Multi 1.20x, Rainbow Portal Chance +2%, Notice Upgrade Cap +5. T2: Pet Quest Cap +1, Golden Lootbug Lantern, Golden Frog Chance +1%."
      },
      {
        "index": 10,
        "name": "Blackened Basker",
        "dock": 10,
        "maxRank": 3,
        "priorityRank": 11,
        "effect": "T1: All Drone Grade Caps +5, Radiant Super Star Chance +2%, Golden Hamburger. T2: Unlock +1 Mining Drone, Radiant Star Chance +2%."
      }
    ],
    "poseidonIdolIndex": 9,
    "obefish": {
      "sourceSheet": "Let's Go Fishing - V2.0.6",
      "dockTicks": [
        5,
        8,
        12,
        16,
        22,
        30,
        40,
        50,
        60,
        70,
        80
      ],
      "fish": [
        {
          "index": 0,
          "name": "Guppy",
          "dock": 1,
          "powerRating": 100
        },
        {
          "index": 1,
          "name": "Bass",
          "dock": 1,
          "powerRating": 170
        },
        {
          "index": 2,
          "name": "Catfish",
          "dock": 1,
          "powerRating": 290
        },
        {
          "index": 3,
          "name": "Golden Trout",
          "dock": 1,
          "powerRating": 490
        },
        {
          "index": 4,
          "name": "Sandscale Carp",
          "dock": 2,
          "powerRating": 240
        },
        {
          "index": 5,
          "name": "Armored Roller",
          "dock": 2,
          "powerRating": 410
        },
        {
          "index": 6,
          "name": "Spiny Puffer",
          "dock": 2,
          "powerRating": 690
        },
        {
          "index": 7,
          "name": "Scarabshoe Crab",
          "dock": 2,
          "powerRating": 1170
        },
        {
          "index": 8,
          "name": "Snow-bellied Swarmer",
          "dock": 3,
          "powerRating": 570
        },
        {
          "index": 9,
          "name": "Frostshell Crab",
          "dock": 3,
          "powerRating": 970
        },
        {
          "index": 10,
          "name": "Frostdrip Spearfish",
          "dock": 3,
          "powerRating": 1650
        },
        {
          "index": 11,
          "name": "Auroreel",
          "dock": 3,
          "powerRating": 2800
        },
        {
          "index": 12,
          "name": "Coral Star",
          "dock": 4,
          "powerRating": 1360
        },
        {
          "index": 13,
          "name": "Anchorfin Stingray",
          "dock": 4,
          "powerRating": 2310
        },
        {
          "index": 14,
          "name": "Pearlescent Tetra",
          "dock": 4,
          "powerRating": 3930
        },
        {
          "index": 15,
          "name": "Gem Whale",
          "dock": 4,
          "powerRating": 6680
        },
        {
          "index": 16,
          "name": "Ionizing Eel",
          "dock": 5,
          "powerRating": 3240
        },
        {
          "index": 17,
          "name": "Gammangler Fish",
          "dock": 5,
          "powerRating": 5510
        },
        {
          "index": 18,
          "name": "Elephant's Blob",
          "dock": 5,
          "powerRating": 9370
        },
        {
          "index": 19,
          "name": "Wastefish",
          "dock": 5,
          "powerRating": 15930
        },
        {
          "index": 20,
          "name": "Hadal Crusher",
          "dock": 6,
          "powerRating": 7740
        },
        {
          "index": 21,
          "name": "Live Sea Mine",
          "dock": 6,
          "powerRating": 13150
        },
        {
          "index": 22,
          "name": "Ventilator Remora",
          "dock": 6,
          "powerRating": 22360
        },
        {
          "index": 23,
          "name": "Wreckshell Pilferer",
          "dock": 6,
          "powerRating": 38020
        },
        {
          "index": 24,
          "name": "Stonescale Carp",
          "dock": 7,
          "powerRating": 27700
        },
        {
          "index": 25,
          "name": "Sturgem",
          "dock": 7,
          "powerRating": 47090
        },
        {
          "index": 26,
          "name": "Conductive Eel",
          "dock": 7,
          "powerRating": 80060
        },
        {
          "index": 27,
          "name": "Arapaim-al",
          "dock": 7,
          "powerRating": 136080
        },
        {
          "index": 28,
          "name": "Molten Archerfish",
          "dock": 8,
          "powerRating": 66090
        },
        {
          "index": 29,
          "name": "Lava Snail",
          "dock": 8,
          "powerRating": 112360
        },
        {
          "index": 30,
          "name": "Obsidian-Tooth Barracuda",
          "dock": 8,
          "powerRating": 191030
        },
        {
          "index": 31,
          "name": "Basalturtle",
          "dock": 8,
          "powerRating": 324740
        },
        {
          "index": 32,
          "name": "Sunglazed Flying Fish",
          "dock": 9,
          "powerRating": 157720
        },
        {
          "index": 33,
          "name": "Cloudcutter Manta",
          "dock": 9,
          "powerRating": 268140
        },
        {
          "index": 34,
          "name": "Shocksailfish",
          "dock": 9,
          "powerRating": 455830
        },
        {
          "index": 35,
          "name": "Lunar Sunfish",
          "dock": 9,
          "powerRating": 774930
        },
        {
          "index": 36,
          "name": "Lanternfish Comet",
          "dock": 10,
          "powerRating": 376390
        },
        {
          "index": 37,
          "name": "UFO",
          "dock": 10,
          "powerRating": 639870
        },
        {
          "index": 38,
          "name": "Sub-Solar Squid",
          "dock": 10,
          "powerRating": 1090000
        },
        {
          "index": 39,
          "name": "Planetary Jellyfish",
          "dock": 10,
          "powerRating": 1850000
        },
        {
          "index": 40,
          "name": "Heliocentric Clam",
          "dock": 11,
          "powerRating": 898180
        },
        {
          "index": 41,
          "name": "Gamma Rayburst Shrimp",
          "dock": 11,
          "powerRating": 1530000
        },
        {
          "index": 42,
          "name": "Galaxia Whale",
          "dock": 11,
          "powerRating": 2600000
        },
        {
          "index": 43,
          "name": "Dark Matter Blackdragon",
          "dock": 11,
          "powerRating": 4410000
        }
      ],
      "upgradeLevelCosts": {
        "0": [
          {
            "level": 1,
            "fishIndex": 0,
            "cost": 10
          },
          {
            "level": 2,
            "fishIndex": 0,
            "cost": 12
          },
          {
            "level": 3,
            "fishIndex": 1,
            "cost": 15
          },
          {
            "level": 4,
            "fishIndex": 1,
            "cost": 18
          },
          {
            "level": 5,
            "fishIndex": 2,
            "cost": 22
          },
          {
            "level": 6,
            "fishIndex": 2,
            "cost": 28
          },
          {
            "level": 7,
            "fishIndex": 3,
            "cost": 34
          },
          {
            "level": 8,
            "fishIndex": 3,
            "cost": 42
          },
          {
            "level": 9,
            "fishIndex": 4,
            "cost": 52
          },
          {
            "level": 10,
            "fishIndex": 4,
            "cost": 64
          },
          {
            "level": 11,
            "fishIndex": 5,
            "cost": 79
          },
          {
            "level": 12,
            "fishIndex": 5,
            "cost": 97
          },
          {
            "level": 13,
            "fishIndex": 6,
            "cost": 119
          },
          {
            "level": 14,
            "fishIndex": 6,
            "cost": 147
          },
          {
            "level": 15,
            "fishIndex": 7,
            "cost": 181
          },
          {
            "level": 16,
            "fishIndex": 7,
            "cost": 223
          },
          {
            "level": 17,
            "fishIndex": 8,
            "cost": 274
          },
          {
            "level": 18,
            "fishIndex": 8,
            "cost": 337
          },
          {
            "level": 19,
            "fishIndex": 9,
            "cost": 415
          },
          {
            "level": 20,
            "fishIndex": 9,
            "cost": 510
          },
          {
            "level": 21,
            "fishIndex": 10,
            "cost": 628
          },
          {
            "level": 22,
            "fishIndex": 10,
            "cost": 772
          },
          {
            "level": 23,
            "fishIndex": 11,
            "cost": 950
          },
          {
            "level": 24,
            "fishIndex": 11,
            "cost": 1169
          },
          {
            "level": 25,
            "fishIndex": 12,
            "cost": 1437
          },
          {
            "level": 26,
            "fishIndex": 12,
            "cost": 1768
          },
          {
            "level": 27,
            "fishIndex": 13,
            "cost": 2175
          },
          {
            "level": 28,
            "fishIndex": 13,
            "cost": 2675
          },
          {
            "level": 29,
            "fishIndex": 14,
            "cost": 3291
          },
          {
            "level": 30,
            "fishIndex": 14,
            "cost": 4048
          },
          {
            "level": 31,
            "fishIndex": 15,
            "cost": 4979
          },
          {
            "level": 32,
            "fishIndex": 15,
            "cost": 6124
          },
          {
            "level": 33,
            "fishIndex": 16,
            "cost": 7532
          },
          {
            "level": 34,
            "fishIndex": 16,
            "cost": 9265
          },
          {
            "level": 35,
            "fishIndex": 17,
            "cost": 11396
          },
          {
            "level": 36,
            "fishIndex": 17,
            "cost": 14017
          },
          {
            "level": 37,
            "fishIndex": 18,
            "cost": 17241
          },
          {
            "level": 38,
            "fishIndex": 18,
            "cost": 21207
          },
          {
            "level": 39,
            "fishIndex": 19,
            "cost": 26085
          },
          {
            "level": 40,
            "fishIndex": 19,
            "cost": 32084
          },
          {
            "level": 41,
            "fishIndex": 20,
            "cost": 39464
          },
          {
            "level": 42,
            "fishIndex": 15,
            "cost": 48541
          },
          {
            "level": 43,
            "fishIndex": 16,
            "cost": 59705
          },
          {
            "level": 44,
            "fishIndex": 17,
            "cost": 73437
          },
          {
            "level": 45,
            "fishIndex": 14,
            "cost": 90328
          },
          {
            "level": 46,
            "fishIndex": 10,
            "cost": 111104
          },
          {
            "level": 47,
            "fishIndex": 4,
            "cost": 136658
          },
          {
            "level": 48,
            "fishIndex": 15,
            "cost": 168089
          },
          {
            "level": 49,
            "fishIndex": 18,
            "cost": 206749
          },
          {
            "level": 50,
            "fishIndex": 19,
            "cost": 254302
          },
          {
            "level": 51,
            "fishIndex": 25,
            "cost": 1560000
          },
          {
            "level": 52,
            "fishIndex": 26,
            "cost": 1920000
          },
          {
            "level": 53,
            "fishIndex": 29,
            "cost": 2370000
          },
          {
            "level": 54,
            "fishIndex": 30,
            "cost": 2910000
          },
          {
            "level": 55,
            "fishIndex": 33,
            "cost": 3580000
          },
          {
            "level": 56,
            "fishIndex": 34,
            "cost": 4400000
          },
          {
            "level": 57,
            "fishIndex": 37,
            "cost": 5420000
          },
          {
            "level": 58,
            "fishIndex": 38,
            "cost": 6660000
          },
          {
            "level": 59,
            "fishIndex": 41,
            "cost": 8190000
          },
          {
            "level": 60,
            "fishIndex": 42,
            "cost": 10080000
          }
        ],
        "1": [
          {
            "level": 1,
            "fishIndex": 1,
            "cost": 12
          },
          {
            "level": 2,
            "fishIndex": 0,
            "cost": 14
          },
          {
            "level": 3,
            "fishIndex": 1,
            "cost": 17
          },
          {
            "level": 4,
            "fishIndex": 0,
            "cost": 21
          },
          {
            "level": 5,
            "fishIndex": 2,
            "cost": 26
          },
          {
            "level": 6,
            "fishIndex": 0,
            "cost": 32
          },
          {
            "level": 7,
            "fishIndex": 2,
            "cost": 39
          },
          {
            "level": 8,
            "fishIndex": 3,
            "cost": 48
          },
          {
            "level": 9,
            "fishIndex": 4,
            "cost": 58
          },
          {
            "level": 10,
            "fishIndex": 5,
            "cost": 71
          },
          {
            "level": 11,
            "fishIndex": 1,
            "cost": 87
          },
          {
            "level": 12,
            "fishIndex": 4,
            "cost": 106
          },
          {
            "level": 13,
            "fishIndex": 3,
            "cost": 130
          },
          {
            "level": 14,
            "fishIndex": 6,
            "cost": 159
          },
          {
            "level": 15,
            "fishIndex": 3,
            "cost": 194
          },
          {
            "level": 16,
            "fishIndex": 5,
            "cost": 236
          },
          {
            "level": 17,
            "fishIndex": 7,
            "cost": 289
          },
          {
            "level": 18,
            "fishIndex": 4,
            "cost": 352
          },
          {
            "level": 19,
            "fishIndex": 5,
            "cost": 430
          },
          {
            "level": 20,
            "fishIndex": 6,
            "cost": 524
          },
          {
            "level": 21,
            "fishIndex": 7,
            "cost": 640
          },
          {
            "level": 22,
            "fishIndex": 8,
            "cost": 781
          },
          {
            "level": 23,
            "fishIndex": 8,
            "cost": 953
          },
          {
            "level": 24,
            "fishIndex": 8,
            "cost": 1162
          },
          {
            "level": 25,
            "fishIndex": 0,
            "cost": 1418
          },
          {
            "level": 26,
            "fishIndex": 9,
            "cost": 1730
          },
          {
            "level": 27,
            "fishIndex": 9,
            "cost": 2111
          },
          {
            "level": 28,
            "fishIndex": 9,
            "cost": 2575
          },
          {
            "level": 29,
            "fishIndex": 10,
            "cost": 3142
          },
          {
            "level": 30,
            "fishIndex": 10,
            "cost": 3833
          },
          {
            "level": 31,
            "fishIndex": 12,
            "cost": 4677
          },
          {
            "level": 32,
            "fishIndex": 12,
            "cost": 5706
          },
          {
            "level": 33,
            "fishIndex": 12,
            "cost": 6961
          },
          {
            "level": 34,
            "fishIndex": 13,
            "cost": 8492
          },
          {
            "level": 35,
            "fishIndex": 13,
            "cost": 10361
          },
          {
            "level": 36,
            "fishIndex": 13,
            "cost": 12640
          },
          {
            "level": 37,
            "fishIndex": 3,
            "cost": 15421
          },
          {
            "level": 38,
            "fishIndex": 3,
            "cost": 18814
          },
          {
            "level": 39,
            "fishIndex": 3,
            "cost": 22953
          },
          {
            "level": 40,
            "fishIndex": 6,
            "cost": 28003
          },
          {
            "level": 41,
            "fishIndex": 6,
            "cost": 34164
          },
          {
            "level": 42,
            "fishIndex": 6,
            "cost": 41680
          },
          {
            "level": 43,
            "fishIndex": 16,
            "cost": 50850
          },
          {
            "level": 44,
            "fishIndex": 3,
            "cost": 62037
          },
          {
            "level": 45,
            "fishIndex": 16,
            "cost": 75685
          },
          {
            "level": 46,
            "fishIndex": 7,
            "cost": 92336
          },
          {
            "level": 47,
            "fishIndex": 16,
            "cost": 112650
          },
          {
            "level": 48,
            "fishIndex": 17,
            "cost": 137433
          },
          {
            "level": 49,
            "fishIndex": 17,
            "cost": 167669
          },
          {
            "level": 50,
            "fishIndex": 17,
            "cost": 204556
          }
        ],
        "2": [
          {
            "level": 1,
            "fishIndex": 3,
            "cost": 15
          },
          {
            "level": 2,
            "fishIndex": 7,
            "cost": 45
          },
          {
            "level": 3,
            "fishIndex": 11,
            "cost": 135
          },
          {
            "level": 4,
            "fishIndex": 15,
            "cost": 405
          },
          {
            "level": 5,
            "fishIndex": 19,
            "cost": 1215
          }
        ],
        "3": [
          {
            "level": 1,
            "fishIndex": 1,
            "cost": 40
          },
          {
            "level": 2,
            "fishIndex": 2,
            "cost": 49
          },
          {
            "level": 3,
            "fishIndex": 3,
            "cost": 61
          },
          {
            "level": 4,
            "fishIndex": 4,
            "cost": 76
          },
          {
            "level": 5,
            "fishIndex": 5,
            "cost": 94
          },
          {
            "level": 6,
            "fishIndex": 4,
            "cost": 117
          },
          {
            "level": 7,
            "fishIndex": 3,
            "cost": 145
          },
          {
            "level": 8,
            "fishIndex": 2,
            "cost": 180
          },
          {
            "level": 9,
            "fishIndex": 1,
            "cost": 223
          },
          {
            "level": 10,
            "fishIndex": 5,
            "cost": 277
          },
          {
            "level": 11,
            "fishIndex": 6,
            "cost": 343
          },
          {
            "level": 12,
            "fishIndex": 7,
            "cost": 426
          },
          {
            "level": 13,
            "fishIndex": 8,
            "cost": 528
          },
          {
            "level": 14,
            "fishIndex": 9,
            "cost": 655
          },
          {
            "level": 15,
            "fishIndex": 10,
            "cost": 812
          },
          {
            "level": 16,
            "fishIndex": 9,
            "cost": 1007
          },
          {
            "level": 17,
            "fishIndex": 8,
            "cost": 1249
          },
          {
            "level": 18,
            "fishIndex": 7,
            "cost": 1549
          },
          {
            "level": 19,
            "fishIndex": 9,
            "cost": 1921
          },
          {
            "level": 20,
            "fishIndex": 11,
            "cost": 2382
          },
          {
            "level": 21,
            "fishIndex": 12,
            "cost": 2954
          },
          {
            "level": 22,
            "fishIndex": 13,
            "cost": 3663
          },
          {
            "level": 23,
            "fishIndex": 14,
            "cost": 4542
          },
          {
            "level": 24,
            "fishIndex": 15,
            "cost": 5633
          },
          {
            "level": 25,
            "fishIndex": 14,
            "cost": 6985
          },
          {
            "level": 26,
            "fishIndex": 13,
            "cost": 8661
          },
          {
            "level": 27,
            "fishIndex": 12,
            "cost": 10740
          },
          {
            "level": 28,
            "fishIndex": 11,
            "cost": 13318
          },
          {
            "level": 29,
            "fishIndex": 10,
            "cost": 16514
          },
          {
            "level": 30,
            "fishIndex": 9,
            "cost": 20478
          },
          {
            "level": 31,
            "fishIndex": 8,
            "cost": 25392
          },
          {
            "level": 32,
            "fishIndex": 7,
            "cost": 31487
          },
          {
            "level": 33,
            "fishIndex": 6,
            "cost": 39043
          },
          {
            "level": 34,
            "fishIndex": 5,
            "cost": 48414
          },
          {
            "level": 35,
            "fishIndex": 4,
            "cost": 60034
          },
          {
            "level": 36,
            "fishIndex": 3,
            "cost": 74442
          },
          {
            "level": 37,
            "fishIndex": 2,
            "cost": 92308
          },
          {
            "level": 38,
            "fishIndex": 1,
            "cost": 114462
          },
          {
            "level": 39,
            "fishIndex": 0,
            "cost": 141933
          },
          {
            "level": 40,
            "fishIndex": 1,
            "cost": 175997
          }
        ],
        "4": [
          {
            "level": 1,
            "fishIndex": 0,
            "cost": 55
          },
          {
            "level": 2,
            "fishIndex": 1,
            "cost": 68
          },
          {
            "level": 3,
            "fishIndex": 2,
            "cost": 85
          },
          {
            "level": 4,
            "fishIndex": 3,
            "cost": 107
          },
          {
            "level": 5,
            "fishIndex": 4,
            "cost": 134
          },
          {
            "level": 6,
            "fishIndex": 5,
            "cost": 167
          },
          {
            "level": 7,
            "fishIndex": 6,
            "cost": 209
          },
          {
            "level": 8,
            "fishIndex": 7,
            "cost": 262
          },
          {
            "level": 9,
            "fishIndex": 0,
            "cost": 327
          },
          {
            "level": 10,
            "fishIndex": 1,
            "cost": 409
          },
          {
            "level": 11,
            "fishIndex": 2,
            "cost": 512
          },
          {
            "level": 12,
            "fishIndex": 3,
            "cost": 640
          },
          {
            "level": 13,
            "fishIndex": 4,
            "cost": 800
          },
          {
            "level": 14,
            "fishIndex": 5,
            "cost": 1000
          },
          {
            "level": 15,
            "fishIndex": 6,
            "cost": 1250
          },
          {
            "level": 16,
            "fishIndex": 7,
            "cost": 1563
          },
          {
            "level": 17,
            "fishIndex": 0,
            "cost": 1953
          },
          {
            "level": 18,
            "fishIndex": 1,
            "cost": 2442
          },
          {
            "level": 19,
            "fishIndex": 2,
            "cost": 3053
          },
          {
            "level": 20,
            "fishIndex": 3,
            "cost": 3816
          },
          {
            "level": 21,
            "fishIndex": 4,
            "cost": 4770
          },
          {
            "level": 22,
            "fishIndex": 5,
            "cost": 5963
          },
          {
            "level": 23,
            "fishIndex": 6,
            "cost": 7453
          },
          {
            "level": 24,
            "fishIndex": 7,
            "cost": 9317
          },
          {
            "level": 25,
            "fishIndex": 0,
            "cost": 11646
          },
          {
            "level": 26,
            "fishIndex": 1,
            "cost": 14558
          },
          {
            "level": 27,
            "fishIndex": 2,
            "cost": 18197
          },
          {
            "level": 28,
            "fishIndex": 3,
            "cost": 22747
          },
          {
            "level": 29,
            "fishIndex": 4,
            "cost": 28434
          },
          {
            "level": 30,
            "fishIndex": 5,
            "cost": 35542
          }
        ],
        "5": [
          {
            "level": 1,
            "fishIndex": 4,
            "cost": 75
          },
          {
            "level": 2,
            "fishIndex": 4,
            "cost": 97
          },
          {
            "level": 3,
            "fishIndex": 5,
            "cost": 126
          },
          {
            "level": 4,
            "fishIndex": 5,
            "cost": 164
          },
          {
            "level": 5,
            "fishIndex": 3,
            "cost": 214
          },
          {
            "level": 6,
            "fishIndex": 3,
            "cost": 278
          },
          {
            "level": 7,
            "fishIndex": 4,
            "cost": 362
          },
          {
            "level": 8,
            "fishIndex": 4,
            "cost": 470
          },
          {
            "level": 9,
            "fishIndex": 5,
            "cost": 611
          },
          {
            "level": 10,
            "fishIndex": 5,
            "cost": 795
          },
          {
            "level": 11,
            "fishIndex": 6,
            "cost": 1033
          },
          {
            "level": 12,
            "fishIndex": 6,
            "cost": 1344
          },
          {
            "level": 13,
            "fishIndex": 8,
            "cost": 1747
          },
          {
            "level": 14,
            "fishIndex": 8,
            "cost": 2271
          },
          {
            "level": 15,
            "fishIndex": 8,
            "cost": 2953
          },
          {
            "level": 16,
            "fishIndex": 8,
            "cost": 3838
          },
          {
            "level": 17,
            "fishIndex": 9,
            "cost": 4990
          },
          {
            "level": 18,
            "fishIndex": 9,
            "cost": 6487
          },
          {
            "level": 19,
            "fishIndex": 9,
            "cost": 8434
          },
          {
            "level": 20,
            "fishIndex": 9,
            "cost": 10964
          }
        ],
        "6": [
          {
            "level": 1,
            "fishIndex": 5,
            "cost": 95
          },
          {
            "level": 2,
            "fishIndex": 5,
            "cost": 123
          },
          {
            "level": 3,
            "fishIndex": 6,
            "cost": 160
          },
          {
            "level": 4,
            "fishIndex": 6,
            "cost": 208
          },
          {
            "level": 5,
            "fishIndex": 8,
            "cost": 271
          },
          {
            "level": 6,
            "fishIndex": 8,
            "cost": 352
          },
          {
            "level": 7,
            "fishIndex": 9,
            "cost": 458
          },
          {
            "level": 8,
            "fishIndex": 9,
            "cost": 596
          },
          {
            "level": 9,
            "fishIndex": 3,
            "cost": 774
          },
          {
            "level": 10,
            "fishIndex": 3,
            "cost": 1007
          },
          {
            "level": 11,
            "fishIndex": 7,
            "cost": 1309
          },
          {
            "level": 12,
            "fishIndex": 7,
            "cost": 1702
          },
          {
            "level": 13,
            "fishIndex": 10,
            "cost": 2213
          },
          {
            "level": 14,
            "fishIndex": 10,
            "cost": 2877
          },
          {
            "level": 15,
            "fishIndex": 8,
            "cost": 3740
          },
          {
            "level": 16,
            "fishIndex": 8,
            "cost": 4862
          },
          {
            "level": 17,
            "fishIndex": 6,
            "cost": 6321
          },
          {
            "level": 18,
            "fishIndex": 0,
            "cost": 8217
          },
          {
            "level": 19,
            "fishIndex": 3,
            "cost": 10683
          },
          {
            "level": 20,
            "fishIndex": 3,
            "cost": 13888
          }
        ],
        "7": [
          {
            "level": 1,
            "fishIndex": 8,
            "cost": 125
          },
          {
            "level": 2,
            "fishIndex": 8,
            "cost": 152
          },
          {
            "level": 3,
            "fishIndex": 8,
            "cost": 186
          },
          {
            "level": 4,
            "fishIndex": 9,
            "cost": 226
          },
          {
            "level": 5,
            "fishIndex": 9,
            "cost": 276
          },
          {
            "level": 6,
            "fishIndex": 9,
            "cost": 337
          },
          {
            "level": 7,
            "fishIndex": 8,
            "cost": 412
          },
          {
            "level": 8,
            "fishIndex": 8,
            "cost": 502
          },
          {
            "level": 9,
            "fishIndex": 8,
            "cost": 613
          },
          {
            "level": 10,
            "fishIndex": 9,
            "cost": 748
          },
          {
            "level": 11,
            "fishIndex": 9,
            "cost": 913
          },
          {
            "level": 12,
            "fishIndex": 9,
            "cost": 1113
          },
          {
            "level": 13,
            "fishIndex": 10,
            "cost": 1359
          },
          {
            "level": 14,
            "fishIndex": 10,
            "cost": 1658
          },
          {
            "level": 15,
            "fishIndex": 10,
            "cost": 2022
          },
          {
            "level": 16,
            "fishIndex": 6,
            "cost": 2467
          },
          {
            "level": 17,
            "fishIndex": 6,
            "cost": 3010
          },
          {
            "level": 18,
            "fishIndex": 6,
            "cost": 3673
          },
          {
            "level": 19,
            "fishIndex": 12,
            "cost": 4481
          },
          {
            "level": 20,
            "fishIndex": 12,
            "cost": 5466
          },
          {
            "level": 21,
            "fishIndex": 12,
            "cost": 6669
          },
          {
            "level": 22,
            "fishIndex": 13,
            "cost": 8137
          },
          {
            "level": 23,
            "fishIndex": 13,
            "cost": 9927
          },
          {
            "level": 24,
            "fishIndex": 13,
            "cost": 12111
          },
          {
            "level": 25,
            "fishIndex": 12,
            "cost": 14775
          },
          {
            "level": 26,
            "fishIndex": 12,
            "cost": 18026
          },
          {
            "level": 27,
            "fishIndex": 12,
            "cost": 21992
          },
          {
            "level": 28,
            "fishIndex": 13,
            "cost": 26830
          },
          {
            "level": 29,
            "fishIndex": 0,
            "cost": 32732
          },
          {
            "level": 30,
            "fishIndex": 0,
            "cost": 39934
          }
        ],
        "8": [
          {
            "level": 1,
            "fishIndex": 0,
            "cost": 145
          },
          {
            "level": 2,
            "fishIndex": 1,
            "cost": 176
          },
          {
            "level": 3,
            "fishIndex": 2,
            "cost": 215
          },
          {
            "level": 4,
            "fishIndex": 3,
            "cost": 263
          },
          {
            "level": 5,
            "fishIndex": 4,
            "cost": 321
          },
          {
            "level": 6,
            "fishIndex": 5,
            "cost": 391
          },
          {
            "level": 7,
            "fishIndex": 6,
            "cost": 478
          },
          {
            "level": 8,
            "fishIndex": 7,
            "cost": 583
          },
          {
            "level": 9,
            "fishIndex": 8,
            "cost": 711
          },
          {
            "level": 10,
            "fishIndex": 9,
            "cost": 868
          },
          {
            "level": 11,
            "fishIndex": 10,
            "cost": 1059
          },
          {
            "level": 12,
            "fishIndex": 11,
            "cost": 1292
          },
          {
            "level": 13,
            "fishIndex": 0,
            "cost": 1576
          },
          {
            "level": 14,
            "fishIndex": 1,
            "cost": 1923
          },
          {
            "level": 15,
            "fishIndex": 2,
            "cost": 2346
          },
          {
            "level": 16,
            "fishIndex": 3,
            "cost": 2862
          },
          {
            "level": 17,
            "fishIndex": 4,
            "cost": 3492
          },
          {
            "level": 18,
            "fishIndex": 5,
            "cost": 4260
          },
          {
            "level": 19,
            "fishIndex": 6,
            "cost": 5198
          },
          {
            "level": 20,
            "fishIndex": 7,
            "cost": 6341
          },
          {
            "level": 21,
            "fishIndex": 8,
            "cost": 7736
          },
          {
            "level": 22,
            "fishIndex": 9,
            "cost": 9438
          },
          {
            "level": 23,
            "fishIndex": 10,
            "cost": 11515
          },
          {
            "level": 24,
            "fishIndex": 11,
            "cost": 14048
          },
          {
            "level": 25,
            "fishIndex": 0,
            "cost": 17139
          },
          {
            "level": 26,
            "fishIndex": 1,
            "cost": 20910
          },
          {
            "level": 27,
            "fishIndex": 2,
            "cost": 25510
          },
          {
            "level": 28,
            "fishIndex": 3,
            "cost": 31123
          },
          {
            "level": 29,
            "fishIndex": 4,
            "cost": 37970
          },
          {
            "level": 30,
            "fishIndex": 5,
            "cost": 46323
          }
        ],
        "9": [
          {
            "level": 1,
            "fishIndex": 2,
            "cost": 175
          },
          {
            "level": 2,
            "fishIndex": 6,
            "cost": 215
          },
          {
            "level": 3,
            "fishIndex": 10,
            "cost": 264
          },
          {
            "level": 4,
            "fishIndex": 2,
            "cost": 325
          },
          {
            "level": 5,
            "fishIndex": 6,
            "cost": 400
          },
          {
            "level": 6,
            "fishIndex": 10,
            "cost": 492
          },
          {
            "level": 7,
            "fishIndex": 12,
            "cost": 605
          },
          {
            "level": 8,
            "fishIndex": 13,
            "cost": 745
          },
          {
            "level": 9,
            "fishIndex": 10,
            "cost": 916
          },
          {
            "level": 10,
            "fishIndex": 2,
            "cost": 1127
          },
          {
            "level": 11,
            "fishIndex": 6,
            "cost": 1387
          },
          {
            "level": 12,
            "fishIndex": 10,
            "cost": 1706
          },
          {
            "level": 13,
            "fishIndex": 6,
            "cost": 2098
          },
          {
            "level": 14,
            "fishIndex": 10,
            "cost": 2581
          },
          {
            "level": 15,
            "fishIndex": 14,
            "cost": 3174
          },
          {
            "level": 16,
            "fishIndex": 12,
            "cost": 3904
          },
          {
            "level": 17,
            "fishIndex": 0,
            "cost": 4803
          },
          {
            "level": 18,
            "fishIndex": 0,
            "cost": 5907
          },
          {
            "level": 19,
            "fishIndex": 12,
            "cost": 7266
          },
          {
            "level": 20,
            "fishIndex": 10,
            "cost": 8937
          },
          {
            "level": 21,
            "fishIndex": 14,
            "cost": 10993
          },
          {
            "level": 22,
            "fishIndex": 12,
            "cost": 13522
          },
          {
            "level": 23,
            "fishIndex": 10,
            "cost": 16632
          },
          {
            "level": 24,
            "fishIndex": 14,
            "cost": 20457
          },
          {
            "level": 25,
            "fishIndex": 12,
            "cost": 25162
          }
        ],
        "10": [
          {
            "level": 1,
            "fishIndex": 0,
            "cost": 205
          },
          {
            "level": 2,
            "fishIndex": 4,
            "cost": 246
          },
          {
            "level": 3,
            "fishIndex": 8,
            "cost": 295
          },
          {
            "level": 4,
            "fishIndex": 12,
            "cost": 354
          },
          {
            "level": 5,
            "fishIndex": 0,
            "cost": 425
          },
          {
            "level": 6,
            "fishIndex": 4,
            "cost": 510
          },
          {
            "level": 7,
            "fishIndex": 8,
            "cost": 612
          },
          {
            "level": 8,
            "fishIndex": 12,
            "cost": 734
          },
          {
            "level": 9,
            "fishIndex": 0,
            "cost": 881
          },
          {
            "level": 10,
            "fishIndex": 4,
            "cost": 1057
          },
          {
            "level": 11,
            "fishIndex": 8,
            "cost": 1269
          },
          {
            "level": 12,
            "fishIndex": 12,
            "cost": 1523
          },
          {
            "level": 13,
            "fishIndex": 0,
            "cost": 1827
          },
          {
            "level": 14,
            "fishIndex": 4,
            "cost": 2193
          },
          {
            "level": 15,
            "fishIndex": 8,
            "cost": 2632
          },
          {
            "level": 16,
            "fishIndex": 12,
            "cost": 3158
          },
          {
            "level": 17,
            "fishIndex": 8,
            "cost": 3790
          },
          {
            "level": 18,
            "fishIndex": 8,
            "cost": 4548
          },
          {
            "level": 19,
            "fishIndex": 9,
            "cost": 5457
          },
          {
            "level": 20,
            "fishIndex": 9,
            "cost": 6549
          },
          {
            "level": 21,
            "fishIndex": 10,
            "cost": 7859
          },
          {
            "level": 22,
            "fishIndex": 10,
            "cost": 9431
          },
          {
            "level": 23,
            "fishIndex": 11,
            "cost": 11317
          },
          {
            "level": 24,
            "fishIndex": 11,
            "cost": 13580
          },
          {
            "level": 25,
            "fishIndex": 12,
            "cost": 16296
          },
          {
            "level": 26,
            "fishIndex": 0,
            "cost": 19556
          },
          {
            "level": 27,
            "fishIndex": 1,
            "cost": 23467
          },
          {
            "level": 28,
            "fishIndex": 2,
            "cost": 28160
          },
          {
            "level": 29,
            "fishIndex": 3,
            "cost": 33793
          },
          {
            "level": 30,
            "fishIndex": 14,
            "cost": 40551
          }
        ],
        "11": [
          {
            "level": 1,
            "fishIndex": 3,
            "cost": 245
          },
          {
            "level": 2,
            "fishIndex": 3,
            "cost": 301
          },
          {
            "level": 3,
            "fishIndex": 3,
            "cost": 370
          },
          {
            "level": 4,
            "fishIndex": 7,
            "cost": 455
          },
          {
            "level": 5,
            "fishIndex": 7,
            "cost": 560
          },
          {
            "level": 6,
            "fishIndex": 7,
            "cost": 689
          },
          {
            "level": 7,
            "fishIndex": 11,
            "cost": 848
          },
          {
            "level": 8,
            "fishIndex": 11,
            "cost": 1043
          },
          {
            "level": 9,
            "fishIndex": 11,
            "cost": 1283
          },
          {
            "level": 10,
            "fishIndex": 12,
            "cost": 1578
          },
          {
            "level": 11,
            "fishIndex": 12,
            "cost": 1941
          },
          {
            "level": 12,
            "fishIndex": 12,
            "cost": 2388
          },
          {
            "level": 13,
            "fishIndex": 13,
            "cost": 2937
          },
          {
            "level": 14,
            "fishIndex": 13,
            "cost": 3613
          },
          {
            "level": 15,
            "fishIndex": 13,
            "cost": 4444
          },
          {
            "level": 16,
            "fishIndex": 14,
            "cost": 5466
          },
          {
            "level": 17,
            "fishIndex": 14,
            "cost": 6724
          },
          {
            "level": 18,
            "fishIndex": 14,
            "cost": 8270
          },
          {
            "level": 19,
            "fishIndex": 16,
            "cost": 10173
          },
          {
            "level": 20,
            "fishIndex": 16,
            "cost": 12513
          },
          {
            "level": 21,
            "fishIndex": 17,
            "cost": 15391
          },
          {
            "level": 22,
            "fishIndex": 17,
            "cost": 18930
          },
          {
            "level": 23,
            "fishIndex": 18,
            "cost": 23285
          },
          {
            "level": 24,
            "fishIndex": 18,
            "cost": 28640
          },
          {
            "level": 25,
            "fishIndex": 18,
            "cost": 35228
          }
        ],
        "12": [
          {
            "level": 1,
            "fishIndex": 23,
            "cost": 2000000
          },
          {
            "level": 2,
            "fishIndex": 27,
            "cost": 3000000
          },
          {
            "level": 3,
            "fishIndex": 31,
            "cost": 4500000
          },
          {
            "level": 4,
            "fishIndex": 35,
            "cost": 6750000
          },
          {
            "level": 5,
            "fishIndex": 39,
            "cost": 10120000
          }
        ],
        "13": [
          {
            "level": 1,
            "fishIndex": 24,
            "cost": 215000
          },
          {
            "level": 2,
            "fishIndex": 25,
            "cost": 258000
          },
          {
            "level": 3,
            "fishIndex": 26,
            "cost": 309600
          },
          {
            "level": 4,
            "fishIndex": 27,
            "cost": 371520
          },
          {
            "level": 5,
            "fishIndex": 24,
            "cost": 445820
          },
          {
            "level": 6,
            "fishIndex": 25,
            "cost": 534990
          },
          {
            "level": 7,
            "fishIndex": 26,
            "cost": 641990
          },
          {
            "level": 8,
            "fishIndex": 27,
            "cost": 770380
          },
          {
            "level": 9,
            "fishIndex": 28,
            "cost": 924460
          },
          {
            "level": 10,
            "fishIndex": 29,
            "cost": 1110000
          },
          {
            "level": 11,
            "fishIndex": 30,
            "cost": 1330000
          },
          {
            "level": 12,
            "fishIndex": 31,
            "cost": 1600000
          },
          {
            "level": 13,
            "fishIndex": 28,
            "cost": 1920000
          },
          {
            "level": 14,
            "fishIndex": 29,
            "cost": 2300000
          },
          {
            "level": 15,
            "fishIndex": 30,
            "cost": 2760000
          },
          {
            "level": 16,
            "fishIndex": 31,
            "cost": 3310000
          },
          {
            "level": 17,
            "fishIndex": 33,
            "cost": 3980000
          },
          {
            "level": 18,
            "fishIndex": 34,
            "cost": 4770000
          },
          {
            "level": 19,
            "fishIndex": 35,
            "cost": 5720000
          },
          {
            "level": 20,
            "fishIndex": 31,
            "cost": 6870000
          }
        ],
        "14": [
          {
            "level": 1,
            "fishIndex": 28,
            "cost": 325000
          },
          {
            "level": 2,
            "fishIndex": 29,
            "cost": 390000
          },
          {
            "level": 3,
            "fishIndex": 30,
            "cost": 468000
          },
          {
            "level": 4,
            "fishIndex": 31,
            "cost": 561600
          },
          {
            "level": 5,
            "fishIndex": 24,
            "cost": 673920
          },
          {
            "level": 6,
            "fishIndex": 25,
            "cost": 808704
          },
          {
            "level": 7,
            "fishIndex": 26,
            "cost": 970445
          },
          {
            "level": 8,
            "fishIndex": 27,
            "cost": 1164534
          },
          {
            "level": 9,
            "fishIndex": 28,
            "cost": 1397441
          },
          {
            "level": 10,
            "fishIndex": 29,
            "cost": 1676929
          },
          {
            "level": 11,
            "fishIndex": 30,
            "cost": 2012314
          },
          {
            "level": 12,
            "fishIndex": 31,
            "cost": 2414777
          },
          {
            "level": 13,
            "fishIndex": 32,
            "cost": 2897733
          },
          {
            "level": 14,
            "fishIndex": 33,
            "cost": 3477279
          },
          {
            "level": 15,
            "fishIndex": 34,
            "cost": 4172735
          },
          {
            "level": 16,
            "fishIndex": 35,
            "cost": 5007282
          },
          {
            "level": 17,
            "fishIndex": 36,
            "cost": 6008738
          },
          {
            "level": 18,
            "fishIndex": 37,
            "cost": 7210486
          },
          {
            "level": 19,
            "fishIndex": 38,
            "cost": 8652583
          },
          {
            "level": 20,
            "fishIndex": 39,
            "cost": 10383100
          }
        ],
        "15": [
          {
            "level": 1,
            "fishIndex": 32,
            "cost": 475000
          },
          {
            "level": 2,
            "fishIndex": 33,
            "cost": 570000
          },
          {
            "level": 3,
            "fishIndex": 34,
            "cost": 684000
          },
          {
            "level": 4,
            "fishIndex": 35,
            "cost": 820800
          },
          {
            "level": 5,
            "fishIndex": 32,
            "cost": 984960
          },
          {
            "level": 6,
            "fishIndex": 33,
            "cost": 1181952
          },
          {
            "level": 7,
            "fishIndex": 34,
            "cost": 1418342
          },
          {
            "level": 8,
            "fishIndex": 35,
            "cost": 1702011
          },
          {
            "level": 9,
            "fishIndex": 36,
            "cost": 2042413
          },
          {
            "level": 10,
            "fishIndex": 37,
            "cost": 2450896
          },
          {
            "level": 11,
            "fishIndex": 38,
            "cost": 2941075
          },
          {
            "level": 12,
            "fishIndex": 39,
            "cost": 3529290
          },
          {
            "level": 13,
            "fishIndex": 40,
            "cost": 4235148
          },
          {
            "level": 14,
            "fishIndex": 41,
            "cost": 5082177
          },
          {
            "level": 15,
            "fishIndex": 42,
            "cost": 6098613
          },
          {
            "level": 16,
            "fishIndex": 43,
            "cost": 7318335
          },
          {
            "level": 17,
            "fishIndex": 35,
            "cost": 8782002
          },
          {
            "level": 18,
            "fishIndex": 36,
            "cost": 10538403
          },
          {
            "level": 19,
            "fishIndex": 37,
            "cost": 12646083
          },
          {
            "level": 20,
            "fishIndex": 38,
            "cost": 15175300
          }
        ],
        "16": [
          {
            "level": 1,
            "fishIndex": 36,
            "cost": 625000
          },
          {
            "level": 2,
            "fishIndex": 36,
            "cost": 750000
          },
          {
            "level": 3,
            "fishIndex": 37,
            "cost": 900000
          },
          {
            "level": 4,
            "fishIndex": 37,
            "cost": 1080000
          },
          {
            "level": 5,
            "fishIndex": 38,
            "cost": 1296000
          },
          {
            "level": 6,
            "fishIndex": 38,
            "cost": 1555200
          },
          {
            "level": 7,
            "fishIndex": 39,
            "cost": 1866240
          },
          {
            "level": 8,
            "fishIndex": 39,
            "cost": 2239488
          },
          {
            "level": 9,
            "fishIndex": 28,
            "cost": 2687386
          },
          {
            "level": 10,
            "fishIndex": 28,
            "cost": 3224863
          },
          {
            "level": 11,
            "fishIndex": 29,
            "cost": 3869835
          },
          {
            "level": 12,
            "fishIndex": 29,
            "cost": 4643802
          },
          {
            "level": 13,
            "fishIndex": 30,
            "cost": 5572563
          },
          {
            "level": 14,
            "fishIndex": 30,
            "cost": 6687075
          },
          {
            "level": 15,
            "fishIndex": 31,
            "cost": 8024490
          },
          {
            "level": 16,
            "fishIndex": 31,
            "cost": 9629388
          },
          {
            "level": 17,
            "fishIndex": 39,
            "cost": 11555266
          },
          {
            "level": 18,
            "fishIndex": 39,
            "cost": 13866319
          },
          {
            "level": 19,
            "fishIndex": 40,
            "cost": 16639583
          },
          {
            "level": 20,
            "fishIndex": 40,
            "cost": 19967500
          },
          {
            "level": 21,
            "fishIndex": 41,
            "cost": 23961000
          },
          {
            "level": 22,
            "fishIndex": 41,
            "cost": 28753200
          },
          {
            "level": 23,
            "fishIndex": 42,
            "cost": 34503840
          },
          {
            "level": 24,
            "fishIndex": 42,
            "cost": 41404608
          },
          {
            "level": 25,
            "fishIndex": 43,
            "cost": 49685530
          }
        ],
        "17": [
          {
            "level": 1,
            "fishIndex": 36,
            "cost": 850000
          },
          {
            "level": 2,
            "fishIndex": 37,
            "cost": 1020000
          },
          {
            "level": 3,
            "fishIndex": 38,
            "cost": 1224000
          },
          {
            "level": 4,
            "fishIndex": 39,
            "cost": 1468800
          },
          {
            "level": 5,
            "fishIndex": 32,
            "cost": 1762560
          },
          {
            "level": 6,
            "fishIndex": 33,
            "cost": 2115072
          },
          {
            "level": 7,
            "fishIndex": 34,
            "cost": 2538086
          },
          {
            "level": 8,
            "fishIndex": 35,
            "cost": 3045704
          },
          {
            "level": 9,
            "fishIndex": 40,
            "cost": 3654844
          },
          {
            "level": 10,
            "fishIndex": 41,
            "cost": 4385813
          },
          {
            "level": 11,
            "fishIndex": 42,
            "cost": 5262976
          },
          {
            "level": 12,
            "fishIndex": 43,
            "cost": 6315571
          },
          {
            "level": 13,
            "fishIndex": 40,
            "cost": 7578685
          },
          {
            "level": 14,
            "fishIndex": 41,
            "cost": 9094422
          },
          {
            "level": 15,
            "fishIndex": 42,
            "cost": 10913307
          },
          {
            "level": 16,
            "fishIndex": 43,
            "cost": 13095968
          },
          {
            "level": 17,
            "fishIndex": 40,
            "cost": 15715162
          },
          {
            "level": 18,
            "fishIndex": 41,
            "cost": 18858194
          },
          {
            "level": 19,
            "fishIndex": 42,
            "cost": 22629833
          },
          {
            "level": 20,
            "fishIndex": 35,
            "cost": 27155800
          },
          {
            "level": 21,
            "fishIndex": 28,
            "cost": 32586960
          },
          {
            "level": 22,
            "fishIndex": 34,
            "cost": 39104352
          },
          {
            "level": 23,
            "fishIndex": 25,
            "cost": 46925222
          },
          {
            "level": 24,
            "fishIndex": 29,
            "cost": 56310267
          },
          {
            "level": 25,
            "fishIndex": 35,
            "cost": 67572320
          },
          {
            "level": 26,
            "fishIndex": 43,
            "cost": 81086784
          },
          {
            "level": 27,
            "fishIndex": 40,
            "cost": 97304141
          },
          {
            "level": 28,
            "fishIndex": 37,
            "cost": 116764969
          },
          {
            "level": 29,
            "fishIndex": 34,
            "cost": 140117963
          },
          {
            "level": 30,
            "fishIndex": 36,
            "cost": 168141556
          }
        ]
      },
      "enhanceGemCosts": {
        "0": {
          "name": "Fish Multiplier",
          "base": 500,
          "step": 500,
          "cap": 99999,
          "maxLevel": 255,
          "unlockBoat": 0,
          "unlockT2Boat": 0,
          "effectType": "fish_multi",
          "perLevel": 0.05
        },
        "1": {
          "name": "Fishing Drone (x1)",
          "base": 750,
          "step": 500,
          "maxLevel": 25,
          "unlockBoat": 0,
          "unlockT2Boat": 0,
          "effectType": "drone_capacity",
          "perLevel": 1
        },
        "2": {
          "name": "Rod Multiplier",
          "base": 850,
          "step": 750,
          "maxLevel": 20,
          "unlockBoat": 0,
          "unlockT2Boat": 0,
          "effectType": "rod_power_multi",
          "perLevel": 0.05
        },
        "3": {
          "name": "Tick Speed",
          "base": 1000,
          "step": 750,
          "maxLevel": 20,
          "unlockBoat": 1,
          "unlockT2Boat": 0,
          "effectType": "tick_reduction_sec",
          "perLevel": 0.5
        },
        "4": {
          "name": "Drone Multiplier",
          "base": 1150,
          "step": 850,
          "maxLevel": 25,
          "unlockBoat": 1,
          "unlockT2Boat": 0,
          "effectType": "drone_power_multi",
          "perLevel": 0.08
        },
        "5": {
          "name": "Token Multiplier",
          "base": 1250,
          "step": 950,
          "maxLevel": 20,
          "unlockBoat": 1,
          "unlockT2Boat": 0,
          "effectType": "token_multi",
          "perLevel": 0.05
        },
        "6": {
          "name": "Double Tick Chance",
          "base": 1450,
          "step": 1050,
          "maxLevel": 20,
          "unlockBoat": 2,
          "unlockT2Boat": 0,
          "effectType": "double_tick_chance",
          "perLevel": 0.005
        },
        "7": {
          "name": "Tiny Notice Chance",
          "base": 1750,
          "step": 1125,
          "maxLevel": 20,
          "unlockBoat": 3,
          "unlockT2Boat": 0,
          "effectType": "tiny_notice_chance",
          "perLevel": 0.005
        },
        "8": {
          "name": "Shiny Multiplier",
          "base": 1950,
          "step": 1325,
          "maxLevel": 20,
          "unlockBoat": 4,
          "unlockT2Boat": 0,
          "effectType": "shiny_multi",
          "perLevel": 0.05
        },
        "9": {
          "name": "Fishing Drone (x3)",
          "base": 2450,
          "step": 1775,
          "maxLevel": 20,
          "unlockBoat": 5,
          "unlockT2Boat": 0,
          "effectType": "drone_capacity",
          "perLevel": 3
        },
        "10": {
          "name": "Tier 2 Dock Ticks",
          "base": 15000,
          "step": 5000,
          "maxLevel": 10,
          "unlockBoat": 5,
          "unlockT2Boat": 1,
          "effectType": "t2_dock_ticks",
          "perLevel": -1
        },
        "11": {
          "name": "Triple Tick Chance",
          "base": 4450,
          "step": 3475,
          "maxLevel": 20,
          "unlockBoat": 5,
          "unlockT2Boat": 2,
          "effectType": "triple_tick_chance",
          "perLevel": 0.004
        },
        "12": {
          "name": "Super Shiny Multi",
          "base": 5550,
          "step": 4250,
          "maxLevel": 20,
          "unlockBoat": 5,
          "unlockT2Boat": 3,
          "effectType": "super_shiny_multi",
          "perLevel": 0.15
        },
        "13": {
          "name": "Tier 2 Dock Power",
          "base": 7550,
          "step": 4950,
          "maxLevel": 20,
          "unlockBoat": 5,
          "unlockT2Boat": 4,
          "effectType": "t2_dock_power",
          "perLevel": 0.05
        },
        "14": {
          "name": "Poly Card Multi",
          "base": 9550,
          "step": 6250,
          "maxLevel": 20,
          "unlockBoat": 5,
          "unlockT2Boat": 5,
          "effectType": "poly_card_multi",
          "perLevel": 0.1
        }
      },
      "fishingSkills": [
        {
          "skillId": "fishing-with-friends",
          "index": 42,
          "name": "Fishing With Friends",
          "maxLevel": 3,
          "spCosts": [
            40,
            50,
            63
          ],
          "gemPerSp": 125
        },
        {
          "skillId": "friendship-ended-with-tier-1-items",
          "index": 43,
          "name": "Friendship Ended With Tier 1 Items",
          "maxLevel": 3,
          "spCosts": [
            50,
            63,
            78
          ],
          "gemPerSp": 125
        },
        {
          "skillId": "lets-pick-up-the-pace",
          "index": 44,
          "name": "Let's Pick Up The Pace",
          "maxLevel": 3,
          "spCosts": [
            40,
            50,
            63
          ],
          "gemPerSp": 125
        },
        {
          "skillId": "with-this-fish-i-summon-two-more-fish",
          "index": 45,
          "name": "With This Fish I Summon Two More Fish",
          "maxLevel": 3,
          "spCosts": [
            50,
            63,
            78
          ],
          "gemPerSp": 125
        },
        {
          "skillId": "motley-school",
          "index": 51,
          "name": "Motley School",
          "maxLevel": 3,
          "spCosts": [
            100,
            125,
            156
          ],
          "gemPerSp": 125
        },
        {
          "skillId": "completionist-gatekeeper",
          "index": 52,
          "name": "Completionist Gatekeeper",
          "maxLevel": 3,
          "spCosts": [
            100,
            125,
            156
          ],
          "gemPerSp": 125
        }
      ]
    },
    "notices": [
      {
        "index": 0,
        "tier": 1,
        "name": "Golden Floor Multiplier",
        "effect": "1.02x",
        "baseCap": 25,
        "fixedCap": false,
        "unlockPrevLv": 0,
        "baseCost": 20,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.2,
        "reason": "Strong early Golden Floor multiplier for bar & ore farming."
      },
      {
        "index": 1,
        "tier": 1,
        "name": "Rainbow Vein Multiplier",
        "effect": "1.05x",
        "baseCap": 25,
        "fixedCap": false,
        "unlockPrevLv": 3,
        "baseCost": 30,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.0,
        "reason": "Boosts Rainbow Vein income and helps unlock higher Tier 1 notices."
      },
      {
        "index": 2,
        "tier": 1,
        "name": "Pickaxe & Bomb Damage",
        "effect": "1.15x",
        "baseCap": 25,
        "fixedCap": false,
        "unlockPrevLv": 3,
        "baseCost": 40,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.15,
        "reason": "Multiplies both Pickaxe and Bomb damage for obelisks and floor clears."
      },
      {
        "index": 3,
        "tier": 1,
        "name": "All Star Multiplier",
        "effect": "+1%",
        "baseCap": 20,
        "fixedCap": false,
        "unlockPrevLv": 3,
        "baseCost": 55,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.15,
        "reason": "Boosts all star gains and gates the Rainbow Floor Chance (+2%) milestone."
      },
      {
        "index": 4,
        "tier": 1,
        "name": "Rainbow Floor Chance",
        "effect": "+2%",
        "baseCap": 1,
        "fixedCap": true,
        "unlockPrevLv": 3,
        "baseCost": 750,
        "costGrowth": 1.25,
        "milestone": true,
        "valueWeight": 3.0,
        "reason": "Huge +2% Rainbow Floor Chance (1-level milestone) & unlocks Experience Gain."
      },
      {
        "index": 5,
        "tier": 1,
        "name": "Experience Gain",
        "effect": "1.25x",
        "baseCap": 30,
        "fixedCap": false,
        "unlockPrevLv": 1,
        "baseCost": 85,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 0.9,
        "reason": "Faster XP levels and unlocks Triple Contract Chance."
      },
      {
        "index": 6,
        "tier": 1,
        "name": "Triple Contract Chance",
        "effect": "+1%",
        "baseCap": 15,
        "fixedCap": false,
        "unlockPrevLv": 3,
        "baseCost": 100,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.0,
        "reason": "Speeds up Contract point progress and unlocks Pet Level Up Chance."
      },
      {
        "index": 7,
        "tier": 1,
        "name": "Pet Level Up Chance",
        "effect": "+0.50%",
        "baseCap": 20,
        "fixedCap": false,
        "unlockPrevLv": 3,
        "baseCost": 120,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.25,
        "reason": "Faster pet leveling across all pets; unlocks Super Star Supernova Multi."
      },
      {
        "index": 8,
        "tier": 1,
        "name": "Super Star Supernova Multi",
        "effect": "+4%",
        "baseCap": 15,
        "fixedCap": false,
        "unlockPrevLv": 3,
        "baseCost": 150,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.1,
        "reason": "Scales Super Star Supernova payouts; unlocks All Floor Multiplier."
      },
      {
        "index": 9,
        "tier": 1,
        "name": "All Floor Multiplier",
        "effect": "+20%",
        "baseCap": 1,
        "fixedCap": true,
        "unlockPrevLv": 3,
        "baseCost": 1500,
        "costGrowth": 1.25,
        "milestone": true,
        "valueWeight": 3.0,
        "reason": "Huge +20% All Floor Multiplier (1-level milestone) & unlocks Bomb Recharge Rate."
      },
      {
        "index": 10,
        "tier": 1,
        "name": "Bomb Recharge Rate",
        "effect": "+0.50%",
        "baseCap": 20,
        "fixedCap": false,
        "unlockPrevLv": 1,
        "baseCost": 200,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.5,
        "reason": "Boosts Gem Bomb and BoP income permanently."
      },
      {
        "index": 11,
        "tier": 1,
        "name": "Golden Vein Multiplier",
        "effect": "1.04x",
        "baseCap": 25,
        "fixedCap": false,
        "unlockPrevLv": 3,
        "baseCost": 240,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.0,
        "reason": "Scales Golden Vein gains and unlocks Star Supernova Multiplier."
      },
      {
        "index": 12,
        "tier": 1,
        "name": "Star Supernova Multiplier",
        "effect": "+1x",
        "baseCap": 3,
        "fixedCap": false,
        "unlockPrevLv": 3,
        "baseCost": 500,
        "costGrowth": 1.5,
        "milestone": false,
        "valueWeight": 1.4,
        "reason": "Large Supernova payout boost; unlocks 10x Craft Chance."
      },
      {
        "index": 13,
        "tier": 1,
        "name": "10x Craft Chance",
        "effect": "+0.5%",
        "baseCap": 10,
        "fixedCap": false,
        "unlockPrevLv": 1,
        "baseCost": 300,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.4,
        "reason": "Higher bar crafting output; gates Remove W3 -30% Game Speed Mod."
      },
      {
        "index": 14,
        "tier": 1,
        "name": "Remove World 3 -30% Game Speed Mod",
        "effect": "+30% W3 Speed",
        "baseCap": 1,
        "fixedCap": true,
        "unlockPrevLv": 3,
        "baseCost": 2500,
        "costGrowth": 1.25,
        "milestone": true,
        "valueWeight": 5.0,
        "reason": "Top Tier 1 Notice goal — permanently removes the World 3 -30% game speed penalty."
      },
      {
        "index": 15,
        "tier": 2,
        "name": "10x Contract Chance",
        "effect": "+0.1%",
        "baseCap": 25,
        "fixedCap": false,
        "unlockPrevLv": 0,
        "baseCost": 80,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.0,
        "reason": "Entry Tier 2 Notice upgrade; gates Veinseeker Grade Cap."
      },
      {
        "index": 16,
        "tier": 2,
        "name": "Veinseeker Grade Cap",
        "effect": "+1",
        "baseCap": 25,
        "fixedCap": false,
        "unlockPrevLv": 5,
        "baseCost": 125,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.1,
        "reason": "Raises Veinseeker Drone grade cap; unlocks 100x Craft Chance."
      },
      {
        "index": 17,
        "tier": 2,
        "name": "100x Craft Chance",
        "effect": "+0.1%",
        "baseCap": 15,
        "fixedCap": false,
        "unlockPrevLv": 5,
        "baseCost": 250,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.2,
        "reason": "Adds 100x crafting procs; unlocks Star Supergiant Chance."
      },
      {
        "index": 18,
        "tier": 2,
        "name": "Star Supergiant Chance",
        "effect": "+0.2%",
        "baseCap": 25,
        "fixedCap": false,
        "unlockPrevLv": 5,
        "baseCost": 175,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.15,
        "reason": "Boosts Supergiant star spawns; gates Midas Drone Enhancement."
      },
      {
        "index": 19,
        "tier": 2,
        "name": "Midas Drone Enhancement",
        "effect": "+0.5% All Star/Grade, Cap +25",
        "baseCap": 1,
        "fixedCap": true,
        "unlockPrevLv": 5,
        "baseCost": 3000,
        "costGrowth": 1.25,
        "milestone": true,
        "valueWeight": 5.0,
        "reason": "Top Tier 2 Notice milestone — unlocks Midas Drone Enhancement (+0.5% All Star Multi/grade)."
      },
      {
        "index": 20,
        "tier": 2,
        "name": "Freebie Jackpot Chance",
        "effect": "+0.1%",
        "baseCap": 25,
        "fixedCap": false,
        "unlockPrevLv": 1,
        "baseCost": 315,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.6,
        "reason": "High-value gem income boost from Freebie jackpots."
      },
      {
        "index": 21,
        "tier": 2,
        "name": "Tier 1 Notice Upgrade Cap",
        "effect": "+1 T1 Cap",
        "baseCap": 5,
        "fixedCap": false,
        "unlockPrevLv": 5,
        "baseCost": 1500,
        "costGrowth": 1.5,
        "milestone": true,
        "valueWeight": 1.8,
        "reason": "Raises the level cap of all scalable Tier 1 Notice upgrades by +1 per level."
      },
      {
        "index": 22,
        "tier": 2,
        "name": "Lasagna: Golden Ore Multi",
        "effect": "+0.15x",
        "baseCap": 25,
        "fixedCap": false,
        "unlockPrevLv": 5,
        "baseCost": 335,
        "costGrowth": 1.25,
        "milestone": false,
        "valueWeight": 1.3,
        "reason": "Boosts Golden Ore Multiplier while Lasagna is active."
      }
    ]
  },
  "obeliskPickaxe": {
    "sourceUrl": "https://shminer.miraheze.org/wiki/Obelisk",
    "upgrades": [
      {
        "index": 0,
        "id": "upgrade-pickaxe",
        "name": "Upgrade Pickaxe",
        "type": "base_pickaxe",
        "maxLevel": 171,
        "world": 1,
        "xpReq": 1,
        "costBar": "Bars + Gold",
        "worldCaps": {
          "1": 52,
          "2": 92,
          "3": 132,
          "4": 171
        }
      },
      {
        "index": 8,
        "id": "runite-dmg",
        "name": "Runite Pickaxe Damage",
        "type": "pct",
        "step": 0.1,
        "maxLevel": 16,
        "world": 1,
        "xpReq": 32,
        "costBar": "Runite Bar"
      },
      {
        "index": 12,
        "id": "amethyst-dmg",
        "name": "Amethyst Pickaxe Damage",
        "type": "pct",
        "step": 0.15,
        "maxLevel": 16,
        "world": 1,
        "xpReq": 48,
        "costBar": "Amethyst Bar"
      },
      {
        "index": 16,
        "id": "demonite-dmg",
        "name": "Demonite Pickaxe Damage",
        "type": "pct",
        "step": 0.2,
        "maxLevel": 16,
        "world": 1,
        "xpReq": 62,
        "costBar": "Demonite Bar + Gold"
      },
      {
        "index": 22,
        "id": "earth-c137-dmg",
        "name": "Earth-C-137 Pickaxe Damage",
        "type": "pct",
        "step": 0.28,
        "maxLevel": 16,
        "world": 1,
        "xpReq": 78,
        "costBar": "Earth-C-137 Bar + Gold"
      },
      {
        "index": 26,
        "id": "blasphemite-dmg",
        "name": "Blasphemite Pickaxe Damage",
        "type": "pct",
        "step": 0.35,
        "maxLevel": 21,
        "world": 1,
        "xpReq": 88,
        "costBar": "Blasphemite Bar + Gold"
      },
      {
        "index": 27,
        "id": "obelisk-armor-red",
        "name": "Obelisk Armor Reduction",
        "type": "armor_red",
        "step": 0.02,
        "maxLevel": 16,
        "world": 1,
        "xpReq": 90,
        "costBar": "Angelite Bar + Gold"
      },
      {
        "index": 32,
        "id": "dmg-per-card",
        "name": "Pickaxe Damage Per Card Owned",
        "type": "per_card",
        "step": 0.01,
        "maxLevel": 16,
        "world": 1,
        "xpReq": 102,
        "costBar": "Cranium Bar + Gold"
      },
      {
        "index": 36,
        "id": "dmg-per-statue-1",
        "name": "Pickaxe Damage Per Statue Owned #1",
        "type": "per_statue",
        "step": 0.05,
        "maxLevel": 100,
        "world": 2,
        "xpReq": 120,
        "costBar": "Twinklestone Bar + Gold"
      },
      {
        "index": 43,
        "id": "dmg-per-statue-2",
        "name": "Pickaxe Damage Per Statue Owned #2",
        "type": "per_statue",
        "step": 0.08,
        "maxLevel": 100,
        "world": 2,
        "xpReq": 155,
        "costBar": "Icebloom Bar + Gold"
      },
      {
        "index": 45,
        "id": "macawrock-dmg",
        "name": "Macawrock Pickaxe Damage",
        "type": "mult",
        "step": 0.02,
        "maxLevel": 50,
        "world": 2,
        "xpReq": 165,
        "costBar": "Macawrock Bar + Gold"
      },
      {
        "index": 50,
        "id": "dmg-per-poly",
        "name": "Pickaxe Damage Per Poly Card",
        "type": "per_poly",
        "step": 0.02,
        "maxLevel": 50,
        "world": 2,
        "xpReq": 190,
        "costBar": "Blood-Onyx Bar + Gold"
      },
      {
        "index": 53,
        "id": "omeletite-dmg",
        "name": "Omeletite Pickaxe Damage",
        "type": "mult",
        "step": 0.04,
        "maxLevel": 50,
        "world": 3,
        "xpReq": 205,
        "costBar": "Omeletite Bar + Gold"
      },
      {
        "index": 61,
        "id": "cognite-dmg",
        "name": "Cognite Pickaxe & Bomb Damage",
        "type": "mult",
        "step": 0.06,
        "maxLevel": 50,
        "world": 3,
        "xpReq": 245,
        "costBar": "Cognite Bar + Gold"
      },
      {
        "index": 73,
        "id": "chronite-dmg",
        "name": "Chronite Pickaxe Damage",
        "type": "mult",
        "step": 0.1,
        "maxLevel": 50,
        "world": 4,
        "xpReq": 305,
        "costBar": "Chronite Bar + Gold"
      },
      {
        "index": 81,
        "id": "carpetite-dmg",
        "name": "Carpetite Pickaxe & Bomb Damage",
        "type": "mult",
        "step": 0.08,
        "maxLevel": 50,
        "world": 4,
        "xpReq": 345,
        "costBar": "Carpetite Bar + Gold"
      },
      {
        "index": 85,
        "id": "carriagum-dmg",
        "name": "Carriagum Pickaxe & Bomb Damage",
        "type": "mult",
        "step": 0.1,
        "maxLevel": 50,
        "world": 4,
        "xpReq": 365,
        "costBar": "Carriagum Bar + Gold"
      }
    ],
    "extraSources": [
      {
        "id": "duck-pet-skin",
        "name": "Duck Pet Skin (Not A Duck)",
        "category": "Armor • Gem",
        "type": "armor_red",
        "step": 0.1,
        "costGems": 1200,
        "costLabel": "1,200 Gems",
        "petIndex": 2,
        "minPetLevel": 5
      },
      {
        "id": "challenge-obelisk-armor",
        "name": "Challenge: Obelisk Armor",
        "category": "Armor • Challenge",
        "type": "armor_red",
        "step": 0.12,
        "estHours": 4,
        "costLabel": "30 Challenge Coins",
        "challengeIndex": 13
      },
      {
        "id": "store-pickaxe-dmg",
        "name": "Store: Pickaxe Damage (+0.20x/lv)",
        "category": "Gem",
        "type": "store_pickaxe",
        "step": 0.2,
        "costPerLevelGems": 200,
        "baseCap": 10
      },
      {
        "id": "dwarf-pet-skin",
        "name": "Dwarf Pet Skin (Torvald the Tiny)",
        "category": "Gem",
        "type": "flat_mult",
        "mult": 1.5,
        "costGems": 1100,
        "costLabel": "1,100 Gems",
        "petIndex": 1,
        "minPetLevel": 1
      },
      {
        "id": "swing-harder",
        "name": "Skill: Swing Harder",
        "category": "Skill",
        "type": "flat_mult",
        "mult": 1.2,
        "skillIndex": 3,
        "spCost": 1,
        "minObelisk": 4,
        "costLabel": "1 SP (~125 Gems)"
      },
      {
        "id": "super-damage",
        "name": "Skill: Super Damage",
        "category": "Skill",
        "type": "flat_mult",
        "mult": 1.4,
        "critDmgAdd": 0.2,
        "skillIndex": 11,
        "spCost": 4,
        "minObelisk": 4,
        "costLabel": "4 SP (~500 Gems)"
      },
      {
        "id": "relic-rampage",
        "name": "Skill: Relic Rampage",
        "category": "Skill",
        "type": "relic_skill",
        "skillIndex": 14,
        "spCost": 3,
        "minObelisk": 4,
        "costLabel": "3 SP (~375 Gems)"
      },
      {
        "id": "wait-my-ultra-crits-can-crit",
        "name": "Skill: Wait My Ultra Crits Can Crit?",
        "category": "Skill",
        "type": "flat_mult",
        "mult": 3.0,
        "omegaCritAdd": 10,
        "skillIndex": 26,
        "spCost": 12,
        "minObelisk": 4,
        "costLabel": "12 SP (~1,500 Gems)"
      },
      {
        "id": "tons-of-damage",
        "name": "Skill: Tons Of Damage",
        "category": "Skill",
        "type": "flat_mult",
        "mult": 2.0,
        "ultraCritAdd": 15,
        "skillIndex": 37,
        "spCost": 36,
        "minObelisk": 23,
        "costLabel": "36 SP (~4,500 Gems)"
      },
      {
        "id": "polychrome-power",
        "name": "Skill: Polychrome Power",
        "category": "Skill",
        "type": "poly_skill",
        "step": 0.03,
        "skillIndex": 41,
        "spCost": 50,
        "minObelisk": 26,
        "costLabel": "50 SP (~6,250 Gems)"
      },
      {
        "id": "idle-obelisk-mincer",
        "name": "Skill: Idle Obelisk Mincer",
        "category": "Skill",
        "type": "flat_mult",
        "mult": 2.5,
        "skillIndex": 60,
        "spCost": 2000,
        "minObelisk": 64,
        "costLabel": "2,000 SP"
      }
    ]
  },
  "codes": {
    "sourceUrl": "https://shminer.miraheze.org/wiki/Codes",
    "entries": [
      {
        "id": "code",
        "code": "CODE",
        "stepId": "code-ob15-misc-card",
        "reward": "Code Misc Card",
        "minObelisk": 15,
        "minWorld": 1,
        "requiresLabel": "OB 15",
        "cloudSave": false,
        "founder": false
      },
      {
        "id": "worldtwobaby",
        "code": "WORLDTWOBABY",
        "stepId": "code-w2-worldtwobaby",
        "reward": "20x Gifts",
        "minObelisk": 19,
        "minWorld": 2,
        "requiresLabel": "W2 Monument",
        "cloudSave": false,
        "founder": false
      },
      {
        "id": "wthreeptwo",
        "code": "WTHREEPTWO",
        "stepId": "code-w3-wthreeptwo",
        "reward": "30x Gifts",
        "minObelisk": 42,
        "minWorld": 3,
        "requiresLabel": "W3 Monument",
        "cloudSave": false,
        "founder": false
      },
      {
        "id": "anotherworldmakeitstop",
        "code": "ANOTHERWORLDMAKEITSTOP",
        "stepId": "code-w4-anotherworld",
        "reward": "40x Gifts",
        "minObelisk": 64,
        "minWorld": 4,
        "requiresLabel": "W4 Monument",
        "cloudSave": false,
        "founder": false
      },
      {
        "id": "kosh",
        "code": "KOSH",
        "reward": "50x Relic Chests; 10x Blue Cows",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": false,
        "founder": false
      },
      {
        "id": "koshroundtwo",
        "code": "KOSHROUNDTWO",
        "reward": "250 Gems; 2x Skill Points",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": false,
        "founder": false
      },
      {
        "id": "osrs",
        "code": "OSRS",
        "reward": "25x Relic Chests; 10x Gifts (required for early Challenge)",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": false,
        "founder": false
      },
      {
        "id": "twentygiftspls",
        "code": "TWENTYGIFTSPLS",
        "reward": "20x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": false,
        "founder": false
      },
      {
        "id": "tellaconcode",
        "code": "TELLACONCODE",
        "reward": "10x Gifts; 10x Blue Cows",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": false,
        "founder": false
      },
      {
        "id": "stickerpack",
        "code": "STICKERPACK",
        "reward": "1x Sticker Pack (V2.2.64+)",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": false,
        "founder": false
      },
      {
        "id": "enrqpgcjsmlvsz",
        "code": "ENRQPGCJSMLVSZ",
        "reward": "10x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "obeliskreddit",
        "code": "OBELISKREDDIT",
        "reward": "5x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "discordtwofivek",
        "code": "DISCORDTWOFIVEK",
        "reward": "25x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "hellothetowerplayers",
        "code": "HELLOTHETOWERPLAYERS",
        "reward": "10x Gifts; 250 Gems",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "maikeru",
        "code": "MAIKERU",
        "reward": "10x Gifts; 100 Gems",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "fray",
        "code": "FRAY",
        "reward": "1x Mythic Chest",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "tellacon",
        "code": "TELLACON",
        "reward": "50x Relic Chests",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "bigdumb",
        "code": "BIGDUMB",
        "reward": "100 Gems; 10x Blue Cows",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "magoodog",
        "code": "MAGOODOG",
        "reward": "50x Relic Chests",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "verf",
        "code": "VERF",
        "reward": "10x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "alien",
        "code": "ALIEN",
        "reward": "5x Gifts; 20x Relic Chests",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "pohx",
        "code": "POHX",
        "reward": "5x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "drswell",
        "code": "DRSWELL",
        "reward": "5x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "fraygotagem",
        "code": "FRAYGOTAGEM",
        "reward": "5x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "gimmetengiftsara",
        "code": "GIMMETENGIFTSARA",
        "reward": "10x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "youdidntseeanything",
        "code": "YOUDIDNTSEEANYTHING",
        "reward": "10x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "anothertengiftsquestionmark",
        "code": "ANOTHERTENGIFTSQUESTIONMARK",
        "reward": "10x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "tellaconpresentationincoming",
        "code": "TELLACONPRESENTATIONINCOMING",
        "reward": "10x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "hegothisobeliskoutonstream",
        "code": "HEGOTHISOBELISKOUTONSTREAM",
        "reward": "10x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "gildedonstreamholy",
        "code": "GILDEDONSTREAMHOLY",
        "reward": "15x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "foundersninetyk",
        "code": "FOUNDERSNINETYK",
        "reward": "90x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "OB 0+",
        "cloudSave": true,
        "founder": false
      },
      {
        "id": "foundercode",
        "code": "FOUNDERCODE",
        "reward": "50x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "Founder",
        "cloudSave": true,
        "founder": true
      },
      {
        "id": "foundertierten",
        "code": "FOUNDERTIERTEN",
        "reward": "100x Gifts",
        "minObelisk": 0,
        "minWorld": 1,
        "requiresLabel": "Founder Tier 10",
        "cloudSave": false,
        "founder": true
      }
    ]
  },
  "floorFarming": {
    "sourceVersion": "3.4.5",
    "sourceUrl": "https://shminer.miraheze.org/wiki/Floors",
    "ores": [
      {
        "id": 1,
        "name": "Tin",
        "world": 1,
        "baseCost": 5,
        "hp": 10
      },
      {
        "id": 2,
        "name": "Copper",
        "world": 1,
        "baseCost": 6,
        "hp": 25
      },
      {
        "id": 3,
        "name": "Mithril",
        "world": 1,
        "baseCost": 7,
        "hp": 60
      },
      {
        "id": 4,
        "name": "Adamant",
        "world": 1,
        "baseCost": 8,
        "hp": 150
      },
      {
        "id": 5,
        "name": "Runite",
        "world": 1,
        "baseCost": 9,
        "hp": 375
      },
      {
        "id": 6,
        "name": "Citrine",
        "world": 1,
        "baseCost": 10,
        "hp": 935
      },
      {
        "id": 7,
        "name": "Amethyst",
        "world": 1,
        "baseCost": 11,
        "hp": 2335
      },
      {
        "id": 8,
        "name": "Topaz",
        "world": 1,
        "baseCost": 12,
        "hp": 5835
      },
      {
        "id": 9,
        "name": "Obsidian",
        "world": 1,
        "baseCost": 13,
        "hp": 14590
      },
      {
        "id": 10,
        "name": "Demonite",
        "world": 1,
        "baseCost": 14,
        "hp": 36600
      },
      {
        "id": 11,
        "name": "VR-Tin",
        "world": 1,
        "baseCost": 16,
        "hp": 91150
      },
      {
        "id": 12,
        "name": "VR-Amethyst",
        "world": 1,
        "baseCost": 18,
        "hp": 227880
      },
      {
        "id": 13,
        "name": "VR-Demonite",
        "world": 1,
        "baseCost": 20,
        "hp": 569680
      },
      {
        "id": 14,
        "name": "VR-ERROR",
        "world": 1,
        "baseCost": 22,
        "hp": 1420000
      },
      {
        "id": 15,
        "name": "Lunarium",
        "world": 1,
        "baseCost": 25,
        "hp": 3560000
      },
      {
        "id": 16,
        "name": "Earth-C-137",
        "world": 1,
        "baseCost": 28,
        "hp": 8900000
      },
      {
        "id": 17,
        "name": "Meteorite",
        "world": 1,
        "baseCost": 31,
        "hp": 22300000
      },
      {
        "id": 18,
        "name": "Singularity",
        "world": 1,
        "baseCost": 34,
        "hp": 55630000
      },
      {
        "id": 19,
        "name": "Halium",
        "world": 1,
        "baseCost": 38,
        "hp": 139080000
      },
      {
        "id": 20,
        "name": "Blasphemite",
        "world": 1,
        "baseCost": 42,
        "hp": 347710000
      },
      {
        "id": 21,
        "name": "Angelite",
        "world": 1,
        "baseCost": 46,
        "hp": 869270000
      },
      {
        "id": 22,
        "name": "Elysium",
        "world": 1,
        "baseCost": 50,
        "hp": 2170000000
      },
      {
        "id": 23,
        "name": "Enemite",
        "world": 1,
        "baseCost": 60,
        "hp": 5430000000
      },
      {
        "id": 24,
        "name": "Beepboopium",
        "world": 1,
        "baseCost": 70,
        "hp": 13580000000
      },
      {
        "id": 25,
        "name": "Radion-73",
        "world": 1,
        "baseCost": 80,
        "hp": 33960000000
      },
      {
        "id": 26,
        "name": "Cranium",
        "world": 1,
        "baseCost": 90,
        "hp": 84890000000
      },
      {
        "id": 27,
        "name": "Lapis",
        "world": 2,
        "baseCost": 100,
        "hp": 424450000000
      },
      {
        "id": 28,
        "name": "Quartz",
        "world": 2,
        "baseCost": 110,
        "hp": 1060000000000
      },
      {
        "id": 29,
        "name": "Glacialite",
        "world": 2,
        "baseCost": 120,
        "hp": 2650000000000
      },
      {
        "id": 30,
        "name": "Twinklestone",
        "world": 2,
        "baseCost": 130,
        "hp": 19900000000000
      },
      {
        "id": 31,
        "name": "Sandcasium",
        "world": 2,
        "baseCost": 140,
        "hp": 16580000000000
      },
      {
        "id": 32,
        "name": "Clamite",
        "world": 2,
        "baseCost": 150,
        "hp": 41450000000000
      },
      {
        "id": 33,
        "name": "Thunderstone",
        "world": 2,
        "baseCost": 160,
        "hp": 103620000000000
      },
      {
        "id": 34,
        "name": "Crabrock",
        "world": 2,
        "baseCost": 170,
        "hp": 1040000000000000
      },
      {
        "id": 35,
        "name": "Hailstone",
        "world": 2,
        "baseCost": 180,
        "hp": 647660000000000
      },
      {
        "id": 36,
        "name": "Frostbite",
        "world": 2,
        "baseCost": 190,
        "hp": 1620000000000000
      },
      {
        "id": 37,
        "name": "Icebloom",
        "world": 2,
        "baseCost": 200,
        "hp": 16190000000000000
      },
      {
        "id": 38,
        "name": "Pinguinus",
        "world": 2,
        "baseCost": 210,
        "hp": 50600000000000000
      },
      {
        "id": 39,
        "name": "Macawrock",
        "world": 2,
        "baseCost": 238,
        "hp": 50600000000000000
      },
      {
        "id": 40,
        "name": "Cocore",
        "world": 2,
        "baseCost": 266,
        "hp": 126500000000000000
      },
      {
        "id": 41,
        "name": "Rafflenium",
        "world": 2,
        "baseCost": 294,
        "hp": 1900000000000000000
      },
      {
        "id": 42,
        "name": "Carnivorian",
        "world": 2,
        "baseCost": 322,
        "hp": 790600000000000000
      },
      {
        "id": 43,
        "name": "Infernite",
        "world": 2,
        "baseCost": 350,
        "hp": 1980000000000000000
      },
      {
        "id": 44,
        "name": "Blood-Onyx",
        "world": 2,
        "baseCost": 378,
        "hp": 4940000000000000000
      },
      {
        "id": 45,
        "name": "Cyrogem",
        "world": 2,
        "baseCost": 406,
        "hp": 12350000000000000000
      },
      {
        "id": 46,
        "name": "Pinnaclite",
        "world": 2,
        "baseCost": 434,
        "hp": 30880000000000000000
      },
      {
        "id": 47,
        "name": "Omeletite",
        "world": 3,
        "baseCost": 502,
        "hp": 1080000000000000000000
      },
      {
        "id": 48,
        "name": "Resinite",
        "world": 3,
        "baseCost": 570,
        "hp": 386030000000000000000
      },
      {
        "id": 49,
        "name": "Impactium",
        "world": 3,
        "baseCost": 638,
        "hp": 965080000000000000000
      },
      {
        "id": 50,
        "name": "Tricerastone",
        "world": 3,
        "baseCost": 706,
        "hp": 21710000000000000524288
      },
      {
        "id": 51,
        "name": "Duelysium",
        "world": 3,
        "baseCost": 774,
        "hp": 6030000000000000524288
      },
      {
        "id": 52,
        "name": "Arcusite",
        "world": 3,
        "baseCost": 842,
        "hp": 15080000000000000000000
      },
      {
        "id": 53,
        "name": "Phalanxite",
        "world": 3,
        "baseCost": 910,
        "hp": 37699999999999998951424
      },
      {
        "id": 54,
        "name": "Guardium",
        "world": 3,
        "baseCost": 978,
        "hp": 94249999999999993184256
      },
      {
        "id": 55,
        "name": "Cognite",
        "world": 3,
        "baseCost": 1046,
        "hp": 235620000000000015728640
      },
      {
        "id": 56,
        "name": "Telophite",
        "world": 3,
        "baseCost": 1114,
        "hp": 589039999999999970639872
      },
      {
        "id": 57,
        "name": "Steamstone",
        "world": 3,
        "baseCost": 1182,
        "hp": 1470000000000000088080384
      },
      {
        "id": 58,
        "name": "Equinine",
        "world": 3,
        "baseCost": 1250,
        "hp": 3680000000000000067108864
      },
      {
        "id": 59,
        "name": "Dynamite",
        "world": 3,
        "baseCost": 1458,
        "hp": 27609999999999998049648640
      },
      {
        "id": 60,
        "name": "Genevium",
        "world": 3,
        "baseCost": 1666,
        "hp": 69029999999999997923819520
      },
      {
        "id": 61,
        "name": "Manhattite",
        "world": 3,
        "baseCost": 1874,
        "hp": 172569999999999992009850880
      },
      {
        "id": 62,
        "name": "Rationium",
        "world": 3,
        "baseCost": 2082,
        "hp": 3879999999999999930609434624
      },
      {
        "id": 63,
        "name": "Vaporium",
        "world": 3,
        "baseCost": 2290,
        "hp": 1080000000000000003355443200
      },
      {
        "id": 64,
        "name": "Palmite",
        "world": 3,
        "baseCost": 2498,
        "hp": 24269999999999999632545415168
      },
      {
        "id": 65,
        "name": "Ransomite",
        "world": 3,
        "baseCost": 2706,
        "hp": 6739999999999999644255911936
      },
      {
        "id": 66,
        "name": "MVPD-1988",
        "world": 3,
        "baseCost": 2914,
        "hp": 16849999999999999110639779840
      },
      {
        "id": 67,
        "name": "Chronite",
        "world": 4,
        "baseCost": 4122,
        "hp": 1050000000000000029323105381908480
      },
      {
        "id": 68,
        "name": "Hattium",
        "world": 4,
        "baseCost": 5330,
        "hp": 2630000000000000196974701354942464
      },
      {
        "id": 69,
        "name": "Pishalvite",
        "world": 4,
        "baseCost": 6538,
        "hp": 6579999999999999607297374756536320
      },
      {
        "id": 70,
        "name": "Teatimium",
        "world": 4,
        "baseCost": 7746,
        "hp": 16499999999999999390221687437918208
      },
      {
        "id": 71,
        "name": "Rumium",
        "world": 4,
        "baseCost": 8954,
        "hp": 41099999999999997936080219258486784
      },
      {
        "id": 72,
        "name": "Anchorium",
        "world": 4,
        "baseCost": 10162,
        "hp": 103000000000000003041160076216762368
      },
      {
        "id": 73,
        "name": "Mateyum",
        "world": 4,
        "baseCost": 11370,
        "hp": 257000000000000000424353171255590912
      },
      {
        "id": 74,
        "name": "Hookite",
        "world": 4,
        "baseCost": 12578,
        "hp": 643000000000000008239429947425292288
      },
      {
        "id": 75,
        "name": "Carpetite",
        "world": 4,
        "baseCost": 13786,
        "hp": 1609999999999999945810845522737496064
      },
      {
        "id": 76,
        "name": "Djinnium",
        "world": 4,
        "baseCost": 14994,
        "hp": 4020000000000000161676525088171622400
      },
      {
        "id": 77,
        "name": "Sinbadium",
        "world": 4,
        "baseCost": 16202,
        "hp": 9999999999999999538762658202121142272
      },
      {
        "id": 78,
        "name": "Turbanite",
        "world": 4,
        "baseCost": 17410,
        "hp": 25100000000000001758355575259329986560
      },
      {
        "id": 79,
        "name": "Carriagum",
        "world": 4,
        "baseCost": 18618,
        "hp": 5639999999999999895700233160694616293376
      },
      {
        "id": 80,
        "name": "Crystal-Rose",
        "world": 4,
        "baseCost": 19826,
        "hp": 1560000000000000093329801579968480673792
      },
      {
        "id": 81,
        "name": "Frogstone",
        "world": 4,
        "baseCost": 21034,
        "hp": 3920000000000000017534354295756586745856
      },
      {
        "id": 82,
        "name": "Slipperite",
        "world": 4,
        "baseCost": 22242,
        "hp": 9799999999999999741604430835734173188096
      },
      {
        "id": 83,
        "name": "Jellystone",
        "world": 4,
        "baseCost": 23450,
        "hp": 219999999999999989758331150789272225710080
      },
      {
        "id": 84,
        "name": "Lollipopite",
        "world": 4,
        "baseCost": 24658,
        "hp": 61300000000000004267970735290644535705600
      },
      {
        "id": 85,
        "name": "Mintium",
        "world": 4,
        "baseCost": 25866,
        "hp": 152999999999999997273478735283918137720832
      },
      {
        "id": 86,
        "name": "Neopolium",
        "world": 4,
        "baseCost": 27074,
        "hp": 383000000000000000633779930261114952089600
      }
    ],
    "veins": [
      {
        "index": 0,
        "name": "Stone Vein",
        "world": 1,
        "firstFloor": 1,
        "lastFloor": 8,
        "rarity": 15,
        "firstOre": 1,
        "lastOre": 5
      },
      {
        "index": 1,
        "name": "Magma Vein",
        "world": 1,
        "firstFloor": 9,
        "lastFloor": 18,
        "rarity": 20,
        "firstOre": 6,
        "lastOre": 10
      },
      {
        "index": 2,
        "name": "Virtual Vein",
        "world": 1,
        "firstFloor": 19,
        "lastFloor": 24,
        "rarity": 25,
        "firstOre": 11,
        "lastOre": 14
      },
      {
        "index": 3,
        "name": "Space Vein",
        "world": 1,
        "firstFloor": 25,
        "lastFloor": 30,
        "rarity": 30,
        "firstOre": 15,
        "lastOre": 18
      },
      {
        "index": 4,
        "name": "Cloud Vein",
        "world": 1,
        "firstFloor": 31,
        "lastFloor": 36,
        "rarity": 35,
        "firstOre": 19,
        "lastOre": 22
      },
      {
        "index": 5,
        "name": "Atomic Vein",
        "world": 1,
        "firstFloor": 37,
        "lastFloor": 42,
        "rarity": 40,
        "firstOre": 23,
        "lastOre": 26
      },
      {
        "index": 6,
        "name": "Deep Sea Vein",
        "world": 2,
        "firstFloor": 43,
        "lastFloor": 48,
        "rarity": 50,
        "firstOre": 27,
        "lastOre": 30
      },
      {
        "index": 7,
        "name": "Beach Vein",
        "world": 2,
        "firstFloor": 49,
        "lastFloor": 54,
        "rarity": 50,
        "firstOre": 31,
        "lastOre": 34
      },
      {
        "index": 8,
        "name": "Valley Vein",
        "world": 2,
        "firstFloor": 55,
        "lastFloor": 60,
        "rarity": 50,
        "firstOre": 35,
        "lastOre": 38
      },
      {
        "index": 9,
        "name": "Jungle Vein",
        "world": 2,
        "firstFloor": 61,
        "lastFloor": 66,
        "rarity": 50,
        "firstOre": 39,
        "lastOre": 42
      },
      {
        "index": 10,
        "name": "Volcano Vein",
        "world": 2,
        "firstFloor": 67,
        "lastFloor": 72,
        "rarity": 50,
        "firstOre": 43,
        "lastOre": 46
      },
      {
        "index": 11,
        "name": "Jurassic Vein",
        "world": 3,
        "firstFloor": 73,
        "lastFloor": 78,
        "rarity": 70,
        "firstOre": 47,
        "lastOre": 50
      },
      {
        "index": 12,
        "name": "Roman Vein",
        "world": 3,
        "firstFloor": 79,
        "lastFloor": 84,
        "rarity": 70,
        "firstOre": 51,
        "lastOre": 54
      },
      {
        "index": 13,
        "name": "Industrial Vein",
        "world": 3,
        "firstFloor": 85,
        "lastFloor": 90,
        "rarity": 70,
        "firstOre": 55,
        "lastOre": 58
      },
      {
        "index": 14,
        "name": "Warfront Vein",
        "world": 3,
        "firstFloor": 91,
        "lastFloor": 96,
        "rarity": 70,
        "firstOre": 59,
        "lastOre": 62
      },
      {
        "index": 15,
        "name": "Neon Vein",
        "world": 3,
        "firstFloor": 97,
        "lastFloor": 102,
        "rarity": 70,
        "firstOre": 63,
        "lastOre": 66
      },
      {
        "index": 16,
        "name": "Wonderland Vein",
        "world": 4,
        "firstFloor": 103,
        "lastFloor": 108,
        "rarity": 100,
        "firstOre": 67,
        "lastOre": 70
      },
      {
        "index": 17,
        "name": "Pirate Vein",
        "world": 4,
        "firstFloor": 109,
        "lastFloor": 114,
        "rarity": 100,
        "firstOre": 71,
        "lastOre": 74
      },
      {
        "index": 18,
        "name": "Arabian Vein",
        "world": 4,
        "firstFloor": 115,
        "lastFloor": 120,
        "rarity": 100,
        "firstOre": 75,
        "lastOre": 78
      },
      {
        "index": 19,
        "name": "Enchanted Vein",
        "world": 4,
        "firstFloor": 121,
        "lastFloor": 126,
        "rarity": 100,
        "firstOre": 79,
        "lastOre": 82
      },
      {
        "index": 20,
        "name": "Candyland Vein",
        "world": 4,
        "firstFloor": 127,
        "lastFloor": 132,
        "rarity": 100,
        "firstOre": 83,
        "lastOre": 86
      }
    ],
    "floors": [
      [
        1,
        1,
        1,
        2,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        2,
        1,
        1,
        2,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        3,
        1,
        2,
        3,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        4,
        1,
        2,
        3,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        5,
        1,
        3,
        4,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        6,
        1,
        3,
        4,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        7,
        1,
        4,
        5,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        8,
        1,
        4,
        5,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        9,
        1,
        5,
        6,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        10,
        1,
        5,
        6,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        11,
        1,
        6,
        7,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        12,
        1,
        6,
        7,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        13,
        1,
        7,
        8,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        14,
        1,
        7,
        8,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        15,
        1,
        8,
        9,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        16,
        1,
        8,
        9,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        17,
        1,
        9,
        10,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        18,
        1,
        9,
        10,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        19,
        1,
        11,
        12,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        20,
        1,
        11,
        12,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        21,
        1,
        12,
        13,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        22,
        1,
        12,
        13,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        23,
        1,
        13,
        14,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        24,
        1,
        13,
        14,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        25,
        1,
        15,
        16,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        26,
        1,
        15,
        16,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        27,
        1,
        16,
        17,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        28,
        1,
        16,
        17,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        29,
        1,
        17,
        18,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        30,
        1,
        17,
        18,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        31,
        1,
        19,
        20,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        32,
        1,
        19,
        20,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        33,
        1,
        20,
        21,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        34,
        1,
        20,
        21,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        35,
        1,
        21,
        22,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        36,
        1,
        21,
        22,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        37,
        1,
        23,
        24,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        38,
        1,
        23,
        24,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        39,
        1,
        24,
        25,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        40,
        1,
        24,
        25,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        41,
        1,
        25,
        26,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        42,
        1,
        25,
        26,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        43,
        2,
        27,
        28,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        44,
        2,
        27,
        28,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        45,
        2,
        28,
        29,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        46,
        2,
        28,
        29,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        47,
        2,
        29,
        30,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        48,
        2,
        29,
        30,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        49,
        2,
        31,
        32,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        50,
        2,
        31,
        32,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        51,
        2,
        32,
        33,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        52,
        2,
        32,
        33,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        53,
        2,
        33,
        34,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        54,
        2,
        33,
        34,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        55,
        2,
        35,
        36,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        56,
        2,
        35,
        36,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        57,
        2,
        36,
        37,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        58,
        2,
        36,
        37,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        59,
        2,
        37,
        38,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        60,
        2,
        37,
        38,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        61,
        2,
        39,
        40,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        62,
        2,
        39,
        40,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        63,
        2,
        40,
        41,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        64,
        2,
        40,
        41,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        65,
        2,
        41,
        42,
        0.8,
        0.2,
        null,
        0.5,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        66,
        2,
        41,
        42,
        0.5,
        0.5,
        null,
        0.5,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        67,
        2,
        43,
        44,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        68,
        2,
        43,
        44,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        69,
        2,
        44,
        45,
        0.8,
        0.2,
        0.5,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        70,
        2,
        44,
        45,
        0.5,
        0.5,
        0.5,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        71,
        2,
        45,
        46,
        0.8,
        0.2,
        0.5,
        1.0,
        1.0,
        0.0,
        1.0,
        0.75
      ],
      [
        72,
        2,
        45,
        46,
        0.5,
        0.5,
        0.5,
        1.0,
        1.0,
        0.0,
        1.0,
        0.75
      ],
      [
        73,
        3,
        47,
        48,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        74,
        3,
        47,
        48,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        75,
        3,
        48,
        49,
        0.8,
        0.2,
        0.5,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        76,
        3,
        48,
        49,
        0.5,
        0.5,
        0.5,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        77,
        3,
        49,
        50,
        0.8,
        0.2,
        0.5,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        78,
        3,
        49,
        50,
        0.5,
        0.5,
        0.5,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        79,
        3,
        51,
        52,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        80,
        3,
        51,
        52,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        81,
        3,
        52,
        53,
        0.8,
        0.2,
        0.45,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        82,
        3,
        52,
        53,
        0.5,
        0.5,
        0.45,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        83,
        3,
        53,
        54,
        0.8,
        0.2,
        0.45,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        84,
        3,
        53,
        54,
        0.5,
        0.5,
        0.45,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        85,
        3,
        55,
        56,
        0.8,
        0.2,
        null,
        0.5,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        86,
        3,
        55,
        56,
        0.5,
        0.5,
        null,
        0.5,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        87,
        3,
        56,
        57,
        0.8,
        0.2,
        0.4,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        88,
        3,
        56,
        57,
        0.5,
        0.5,
        0.4,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        89,
        3,
        57,
        58,
        0.8,
        0.2,
        0.4,
        1.0,
        1.0,
        0.0,
        1.0,
        0.75
      ],
      [
        90,
        3,
        57,
        58,
        0.5,
        0.5,
        0.4,
        1.0,
        1.0,
        0.0,
        1.0,
        0.75
      ],
      [
        91,
        3,
        59,
        60,
        0.8,
        0.2,
        0.45,
        1.0,
        1.0,
        0.0,
        1.0,
        0.75
      ],
      [
        92,
        3,
        59,
        60,
        0.5,
        0.5,
        0.45,
        1.0,
        1.0,
        0.0,
        1.0,
        0.75
      ],
      [
        93,
        3,
        60,
        61,
        0.8,
        0.2,
        0.45,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        94,
        3,
        60,
        61,
        0.5,
        0.5,
        0.45,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        95,
        3,
        61,
        62,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        96,
        3,
        61,
        62,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        97,
        3,
        63,
        64,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        0.75
      ],
      [
        98,
        3,
        63,
        64,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        0.75
      ],
      [
        99,
        3,
        64,
        65,
        0.8,
        0.2,
        0.4,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        100,
        3,
        64,
        65,
        0.5,
        0.5,
        0.4,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        101,
        3,
        65,
        66,
        0.8,
        0.2,
        0.4,
        0.4,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        102,
        3,
        65,
        66,
        0.5,
        0.5,
        0.4,
        0.4,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        103,
        4,
        67,
        68,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        0.4,
        1.0
      ],
      [
        104,
        4,
        67,
        68,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        0.4,
        1.0
      ],
      [
        105,
        4,
        68,
        69,
        0.8,
        0.2,
        0.4,
        1.0,
        1.0,
        0.0,
        0.4,
        1.0
      ],
      [
        106,
        4,
        68,
        69,
        0.5,
        0.5,
        0.4,
        1.0,
        1.0,
        0.0,
        0.4,
        1.0
      ],
      [
        107,
        4,
        69,
        70,
        0.8,
        0.2,
        0.4,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        108,
        4,
        69,
        70,
        0.5,
        0.5,
        0.4,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        109,
        4,
        71,
        72,
        0.8,
        0.2,
        null,
        0.4,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        110,
        4,
        71,
        72,
        0.5,
        0.5,
        null,
        0.4,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        111,
        4,
        72,
        73,
        0.8,
        0.2,
        0.35,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        112,
        4,
        72,
        73,
        0.5,
        0.5,
        0.35,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        113,
        4,
        73,
        74,
        0.8,
        0.2,
        0.35,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        114,
        4,
        73,
        74,
        0.5,
        0.5,
        0.35,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        115,
        4,
        75,
        76,
        0.8,
        0.2,
        null,
        1.0,
        0.5,
        0.0,
        1.0,
        1.0
      ],
      [
        116,
        4,
        75,
        76,
        0.5,
        0.5,
        null,
        1.0,
        0.5,
        0.0,
        1.0,
        1.0
      ],
      [
        117,
        4,
        76,
        77,
        0.8,
        0.2,
        0.3,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        118,
        4,
        76,
        77,
        0.5,
        0.5,
        0.3,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        119,
        4,
        77,
        78,
        0.8,
        0.2,
        0.3,
        1.0,
        1.0,
        0.0,
        1.0,
        0.7
      ],
      [
        120,
        4,
        77,
        78,
        0.5,
        0.5,
        0.3,
        1.0,
        1.0,
        0.0,
        1.0,
        0.7
      ],
      [
        121,
        4,
        79,
        80,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        0.6
      ],
      [
        122,
        4,
        79,
        80,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        1.0,
        0.6
      ],
      [
        123,
        4,
        80,
        81,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        -0.15,
        1.0,
        0.6
      ],
      [
        124,
        4,
        80,
        81,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        -0.15,
        1.0,
        0.6
      ],
      [
        125,
        4,
        81,
        82,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        -0.15,
        1.0,
        1.0
      ],
      [
        126,
        4,
        81,
        82,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        -0.15,
        1.0,
        1.0
      ],
      [
        127,
        4,
        83,
        84,
        0.8,
        0.2,
        0.3,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        128,
        4,
        83,
        84,
        0.5,
        0.5,
        0.3,
        1.0,
        1.0,
        0.0,
        1.0,
        1.0
      ],
      [
        129,
        4,
        84,
        85,
        0.8,
        0.2,
        0.3,
        1.0,
        1.0,
        0.0,
        0.4,
        1.0
      ],
      [
        130,
        4,
        84,
        85,
        0.5,
        0.5,
        0.3,
        1.0,
        1.0,
        0.0,
        0.4,
        1.0
      ],
      [
        131,
        4,
        85,
        86,
        0.8,
        0.2,
        null,
        1.0,
        1.0,
        0.0,
        0.4,
        1.0
      ],
      [
        132,
        4,
        85,
        86,
        0.5,
        0.5,
        null,
        1.0,
        1.0,
        0.0,
        0.4,
        1.0
      ]
    ]
  },
  "contractsData": {
    "sourceUrl": "https://shminer.miraheze.org/wiki/Contracts",
    "upgrades": [
      {
        "index": 0,
        "id": "w1_pickaxe_dmg_per_contract",
        "world": 1,
        "order": 0,
        "name": "Pickaxe Damage Per Contract",
        "shortName": "Pickaxe Dmg / Contract",
        "bonusPerLv": 1,
        "unit": "%/contract",
        "baseMax": 1,
        "obMin": 0,
        "costType": "linear",
        "baseCost": 10,
        "scale": 490,
        "overrideLevel": {
          "3": 1500,
          "5": 5000,
          "7": 12500,
          "8": 14000
        },
        "overrideScaling": {
          "3": 1500,
          "5": 3500,
          "8": 3000
        }
      },
      {
        "index": 1,
        "id": "w1_triple_craft",
        "world": 1,
        "order": 1,
        "name": "Triple Craft Chance",
        "shortName": "Triple Craft",
        "bonusPerLv": 1,
        "unit": "%",
        "baseMax": 5,
        "obMin": 0,
        "costType": "exponential",
        "baseCost": 14,
        "scale": 1.3
      },
      {
        "index": 2,
        "id": "w1_pickaxe_super_crit",
        "world": 1,
        "order": 2,
        "name": "Pickaxe Super Crit Chance",
        "shortName": "Super Crit",
        "bonusPerLv": 2,
        "unit": "%",
        "baseMax": 5,
        "obMin": 0,
        "costType": "exponential",
        "baseCost": 18,
        "scale": 1.3
      },
      {
        "index": 3,
        "id": "w1_bomb_recharge",
        "world": 1,
        "order": 3,
        "name": "Bomb Recharge Rate",
        "shortName": "Bomb Recharge",
        "bonusPerLv": 3,
        "unit": "%",
        "baseMax": 5,
        "obMin": 0,
        "costType": "exponential",
        "baseCost": 22,
        "scale": 1.3
      },
      {
        "index": 4,
        "id": "w1_exp_gain",
        "world": 1,
        "order": 4,
        "name": "EXP Gain",
        "shortName": "EXP Gain",
        "bonusPerLv": 10,
        "unit": "%",
        "baseMax": 5,
        "obMin": 0,
        "costType": "exponential",
        "baseCost": 26,
        "scale": 1.3
      },
      {
        "index": 5,
        "id": "w1_pickaxe_crit_dmg",
        "world": 1,
        "order": 5,
        "name": "Pickaxe Crit Damage",
        "shortName": "Crit Damage",
        "bonusPerLv": 8,
        "unit": "%",
        "baseMax": 5,
        "obMin": 0,
        "costType": "exponential",
        "baseCost": 30,
        "scale": 1.3
      },
      {
        "index": 6,
        "id": "w1_pickaxe_dmg",
        "world": 1,
        "order": 6,
        "name": "Pickaxe Damage",
        "shortName": "Pickaxe Dmg",
        "bonusPerLv": 15,
        "unit": "%",
        "baseMax": 3,
        "obMin": 0,
        "costType": "exponential",
        "baseCost": 34,
        "scale": 1.3
      },
      {
        "index": 7,
        "id": "w1_upgrade_bar_cost",
        "world": 1,
        "order": 7,
        "name": "Upgrade Bar Cost",
        "shortName": "Bar Cost",
        "bonusPerLv": -5,
        "unit": "%",
        "baseMax": 3,
        "obMin": 0,
        "costType": "exponential",
        "baseCost": 38,
        "scale": 1.3
      },
      {
        "index": 8,
        "id": "w1_prestige_point_gain",
        "world": 1,
        "order": 8,
        "name": "Prestige Point Gain",
        "shortName": "Prestige Gain",
        "bonusPerLv": 10,
        "unit": "%",
        "baseMax": 3,
        "obMin": 0,
        "costType": "exponential",
        "baseCost": 42,
        "scale": 1.3
      },
      {
        "index": 9,
        "id": "w1_10x_craft",
        "world": 1,
        "order": 9,
        "name": "10x Craft Chance",
        "shortName": "10x Craft",
        "bonusPerLv": 1,
        "unit": "%",
        "baseMax": 1,
        "obMin": 0,
        "costType": "exponential",
        "baseCost": 150,
        "scale": 1.6
      },
      {
        "index": 10,
        "id": "w2_bomb_dmg_per_contract",
        "world": 2,
        "order": 0,
        "name": "Bomb Damage Per Contract",
        "shortName": "Bomb Dmg / Contract",
        "bonusPerLv": 1,
        "unit": "%/contract",
        "baseMax": 1,
        "obMin": 0,
        "costType": "linear",
        "baseCost": 100,
        "scale": 400,
        "overrideLevel": {
          "3": 1500,
          "5": 5000,
          "7": 12500,
          "8": 14000
        },
        "overrideScaling": {
          "3": 1500,
          "5": 3500,
          "8": 3000
        }
      },
      {
        "index": 11,
        "id": "w2_ore_sell_price",
        "world": 2,
        "order": 1,
        "name": "Ore Sell Price",
        "shortName": "Ore Sell Price",
        "bonusPerLv": 15,
        "unit": "%",
        "baseMax": 10,
        "obMin": 0,
        "costType": "exponential",
        "baseCost": 75,
        "scale": 1.3
      },
      {
        "index": 12,
        "id": "w2_vein_income",
        "world": 2,
        "order": 2,
        "name": "Vein Income Multiplier",
        "shortName": "Vein Income",
        "bonusPerLv": 4,
        "unit": "%",
        "baseMax": 5,
        "obMin": 0,
        "costType": "exponential",
        "baseCost": 100,
        "scale": 1.3
      },
      {
        "index": 13,
        "id": "w2_ultra_crit",
        "world": 2,
        "order": 3,
        "name": "Pickaxe & Bomb Ultra Crit",
        "shortName": "Ultra Crit",
        "bonusPerLv": 1,
        "unit": "%",
        "baseMax": 5,
        "obMin": 0,
        "costType": "exponential",
        "baseCost": 125,
        "scale": 1.3
      },
      {
        "index": 14,
        "id": "w2_golden_floor_multi",
        "world": 2,
        "order": 4,
        "name": "Golden Floor Multiplier",
        "shortName": "Golden Floor Multi",
        "bonusPerLv": 3,
        "unit": "%",
        "baseMax": 5,
        "obMin": 20,
        "costType": "exponential",
        "baseCost": 150,
        "scale": 1.3
      },
      {
        "index": 15,
        "id": "w2_golden_vein_chance",
        "world": 2,
        "order": 5,
        "name": "Golden Vein Chance",
        "shortName": "Golden Vein",
        "bonusPerLv": 1,
        "unit": "%",
        "baseMax": 5,
        "obMin": 20,
        "costType": "exponential",
        "baseCost": 175,
        "scale": 1.3
      },
      {
        "index": 16,
        "id": "w2_super_star_spawn",
        "world": 2,
        "order": 6,
        "name": "Super Star Spawn Rate",
        "shortName": "Super Star Spawn",
        "bonusPerLv": 3,
        "unit": "%",
        "baseMax": 5,
        "obMin": 23,
        "costType": "exponential",
        "baseCost": 200,
        "scale": 1.3
      },
      {
        "index": 17,
        "id": "w2_base_game_speed",
        "world": 2,
        "order": 7,
        "name": "Base Game Speed",
        "shortName": "Base Game Speed",
        "bonusPerLv": 1,
        "unit": "%",
        "baseMax": 10,
        "obMin": 23,
        "costType": "exponential",
        "baseCost": 250,
        "scale": 1.3
      },
      {
        "index": 18,
        "id": "w2_rainbow_floor_multi",
        "world": 2,
        "order": 8,
        "name": "Rainbow Floor Multi",
        "shortName": "Rainbow Floor Multi",
        "bonusPerLv": 2,
        "unit": "%",
        "baseMax": 10,
        "obMin": 28,
        "costType": "exponential",
        "baseCost": 265,
        "scale": 1.3
      },
      {
        "index": 19,
        "id": "w2_super_star_supernova",
        "world": 2,
        "order": 9,
        "name": "Super Star Supernova Chance",
        "shortName": "Supernova Chance",
        "bonusPerLv": 0.15,
        "unit": "%",
        "baseMax": 10,
        "obMin": 28,
        "costType": "exponential",
        "baseCost": 280,
        "scale": 1.3
      },
      {
        "index": 20,
        "id": "w3_rainbow_floor_chance",
        "world": 3,
        "order": 0,
        "name": "Rainbow Floor Chance",
        "shortName": "Rainbow Floor Chance",
        "bonusPerLv": 0.3,
        "unit": "%",
        "baseMax": 10,
        "obMin": 42,
        "costType": "exponential",
        "baseCost": 300,
        "scale": 1.25
      },
      {
        "index": 21,
        "id": "w3_golden_ore_chance",
        "world": 3,
        "order": 1,
        "name": "Golden Ore Chance",
        "shortName": "Golden Ore Chance",
        "bonusPerLv": 0.2,
        "unit": "%",
        "baseMax": 15,
        "obMin": 42,
        "costType": "exponential",
        "baseCost": 325,
        "scale": 1.3
      },
      {
        "index": 22,
        "id": "w3_omega_crit",
        "world": 3,
        "order": 2,
        "name": "Pickaxe & Bomb Omega Crit",
        "shortName": "Omega Crit",
        "bonusPerLv": 2,
        "unit": "%",
        "baseMax": 15,
        "obMin": 42,
        "costType": "exponential",
        "baseCost": 350,
        "scale": 1.3
      },
      {
        "index": 23,
        "id": "w3_pickaxe_bomb_dmg",
        "world": 3,
        "order": 3,
        "name": "Pickaxe & Bomb Damage",
        "shortName": "Pickaxe & Bomb Dmg",
        "bonusPerLv": 1.08,
        "unit": "x",
        "baseMax": 5,
        "obMin": 45,
        "costType": "exponential",
        "baseCost": 400,
        "scale": 1.3
      },
      {
        "index": 24,
        "id": "w3_star_supergiant",
        "world": 3,
        "order": 4,
        "name": "Star Supergiant Chance",
        "shortName": "Star Supergiant",
        "bonusPerLv": 0.2,
        "unit": "%",
        "baseMax": 5,
        "obMin": 50,
        "costType": "exponential",
        "baseCost": 520,
        "scale": 1.25,
        "overrideScaling": {
          "3": 1.3
        }
      },
      {
        "index": 25,
        "id": "w3_super_star_supergiant",
        "world": 3,
        "order": 5,
        "name": "Super Star Supergiant Chance",
        "shortName": "SS Supergiant",
        "bonusPerLv": 0.1,
        "unit": "%",
        "baseMax": 5,
        "obMin": 52,
        "costType": "exponential",
        "baseCost": 750,
        "scale": 1.3
      },
      {
        "index": 26,
        "id": "w4_rainbow_vein_multi",
        "world": 4,
        "order": 0,
        "name": "Rainbow Vein Multiplier",
        "shortName": "Rainbow Vein Multi",
        "bonusPerLv": 1,
        "unit": "%",
        "baseMax": 5,
        "obMin": 62,
        "costType": "exponential",
        "baseCost": 2500,
        "scale": 1.3
      },
      {
        "index": 27,
        "id": "w4_prismatic_floor_multi",
        "world": 4,
        "order": 1,
        "name": "Prismatic Floor Multi",
        "shortName": "Prismatic Floor Multi",
        "bonusPerLv": 0.5,
        "unit": "%",
        "baseMax": 5,
        "obMin": 64,
        "costType": "exponential",
        "baseCost": 3250,
        "scale": 1.3
      },
      {
        "index": 28,
        "id": "w4_all_star_multi",
        "world": 4,
        "order": 2,
        "name": "All Star Multiplier",
        "shortName": "All Star Multi",
        "bonusPerLv": 0.65,
        "unit": "%",
        "baseMax": 5,
        "obMin": 65,
        "costType": "exponential",
        "baseCost": 4000,
        "scale": 1.3
      },
      {
        "index": 29,
        "id": "w4_lootfrog_triple",
        "world": 4,
        "order": 3,
        "name": "Lootfrog Triple Spawn Chance",
        "shortName": "Lootfrog Triple",
        "bonusPerLv": 0.1,
        "unit": "%",
        "baseMax": 5,
        "obMin": 66,
        "costType": "exponential",
        "baseCost": 4750,
        "scale": 1.3
      },
      {
        "index": 30,
        "id": "w4_golden_void_portal",
        "world": 4,
        "order": 4,
        "name": "Golden Void Portal Chance",
        "shortName": "Golden Void Portal",
        "bonusPerLv": 0.1,
        "unit": "%",
        "baseMax": 5,
        "obMin": 67,
        "costType": "exponential",
        "baseCost": 5500,
        "scale": 1.3
      },
      {
        "index": 31,
        "id": "w4_all_radiant_multi",
        "world": 4,
        "order": 5,
        "name": "All Radiant Multis",
        "shortName": "All Radiant Multis",
        "bonusPerLv": 1,
        "unit": "%",
        "baseMax": 5,
        "obMin": 70,
        "costType": "exponential",
        "baseCost": 6000,
        "scale": 1.3
      },
      {
        "index": 32,
        "id": "w4_rune_craft_multi",
        "world": 4,
        "order": 6,
        "name": "Rune Craft Multi",
        "shortName": "Rune Craft Multi",
        "bonusPerLv": 0.5,
        "unit": "%",
        "baseMax": 5,
        "obMin": 71,
        "costType": "exponential",
        "baseCost": 6500,
        "scale": 1.3
      },
      {
        "index": 33,
        "id": "w4_all_portal_multi",
        "world": 4,
        "order": 7,
        "name": "All Portal Multi",
        "shortName": "All Portal Multi",
        "bonusPerLv": 0.4,
        "unit": "%",
        "baseMax": 5,
        "obMin": 73,
        "costType": "exponential",
        "baseCost": 885,
        "scale": 1.3
      }
    ]
  },
  "miscCardsCatalog": {
    "sourceUrl": "https://shminer.miraheze.org/wiki/Cards",
    "gildGemCost": 1500,
    "cards": [
      {
        "id": "code",
        "name": "Code",
        "minObelisk": 15,
        "minWorld": 1,
        "requiresLabel": "OB 15",
        "howToObtain": "Enter code CODE in Options → Redeem Code",
        "stdOdds": "Guaranteed",
        "polyOdds": "Guaranteed",
        "effectStandard": "Item Duration 1.01x",
        "effectGilded": "1.03x",
        "effectPoly": "1.06x",
        "gildGemCost": 1500,
        "gildTier": "high"
      },
      {
        "id": "alex",
        "name": "Alex",
        "minObelisk": 15,
        "minWorld": 1,
        "requiresLabel": "OB 15",
        "howToObtain": "Credits → tap Alex character",
        "stdOdds": "1/169",
        "polyOdds": "1/69",
        "effectStandard": "Pickaxe Damage 1.10x",
        "effectGilded": "1.20x",
        "effectPoly": "1.40x",
        "gildGemCost": 1500,
        "gildTier": "high"
      },
      {
        "id": "store",
        "name": "Store",
        "minObelisk": 15,
        "minWorld": 1,
        "requiresLabel": "OB 15",
        "howToObtain": "Pin ONLY Store menu to bottom-left bar & tap it",
        "stdOdds": "1/125",
        "polyOdds": "1/10",
        "effectStandard": "Freebie Timer -2s",
        "effectGilded": "-4s",
        "effectPoly": "-6s",
        "gildGemCost": 1500,
        "gildTier": "high"
      },
      {
        "id": "tellacon",
        "name": "Tellacon",
        "minObelisk": 15,
        "minWorld": 1,
        "requiresLabel": "OB 15",
        "howToObtain": "Pin Stats menu & tap it",
        "stdOdds": "1/150",
        "polyOdds": "1/30",
        "effectStandard": "Vein Income Multi 1.02x",
        "effectGilded": "1.04x",
        "effectPoly": "1.08x",
        "gildGemCost": 1500,
        "gildTier": "high"
      },
      {
        "id": "pet-pet",
        "name": "Pet Pet",
        "minObelisk": 15,
        "minWorld": 1,
        "requiresLabel": "OB 15",
        "howToObtain": "Disable Free Roam & tap Pets on main screen",
        "stdOdds": "1/30",
        "polyOdds": "1/30",
        "effectStandard": "Pet Level Up Chance +1%",
        "effectGilded": "+2%",
        "effectPoly": "+4%",
        "gildGemCost": 1500,
        "gildTier": "high"
      },
      {
        "id": "relic",
        "name": "Relic",
        "minObelisk": 15,
        "minWorld": 1,
        "requiresLabel": "OB 15",
        "howToObtain": "Open exactly 69 Relic Chests via Open All",
        "stdOdds": "Guaranteed",
        "polyOdds": "Guaranteed",
        "effectStandard": "Extra Relic Chest Chance +1%",
        "effectGilded": "+2%",
        "effectPoly": "+3%",
        "gildGemCost": 1500,
        "gildTier": "high"
      },
      {
        "id": "frozenara",
        "name": "FrozenAra",
        "minObelisk": 15,
        "minWorld": 1,
        "requiresLabel": "OB 15",
        "howToObtain": "Cloud Zone (F31–36), tap Relic Chest meter",
        "stdOdds": "1/100",
        "polyOdds": "1/35",
        "effectStandard": "10x Contract Chance +0.10%",
        "effectGilded": "+0.20%",
        "effectPoly": "+0.30%",
        "gildGemCost": 1500,
        "gildTier": "poly_count"
      },
      {
        "id": "yummy-pizza",
        "name": "Yummy Pizza",
        "minObelisk": 15,
        "minWorld": 1,
        "requiresLabel": "OB 15",
        "howToObtain": "Tap Blue Cow card in the Card List",
        "stdOdds": "1/250",
        "polyOdds": "1/100",
        "effectStandard": "All Floor Multi 1.01x",
        "effectGilded": "1.02x",
        "effectPoly": "1.03x",
        "gildGemCost": 1500,
        "gildTier": "poly_count"
      },
      {
        "id": "miner-name",
        "name": "Miner Name",
        "minObelisk": 15,
        "minWorld": 1,
        "requiresLabel": "OB 15",
        "howToObtain": "Reroll Miner Name",
        "stdOdds": "1/300",
        "polyOdds": "1/100",
        "effectStandard": "EXP Gain 1.10x",
        "effectGilded": "1.20x",
        "effectPoly": "1.40x",
        "gildGemCost": 1500,
        "gildTier": "poly_count"
      },
      {
        "id": "celios-hat",
        "name": "Celio's Hat",
        "minObelisk": 15,
        "minWorld": 1,
        "requiresLabel": "OB 15",
        "howToObtain": "Atomic Zone (F37–42), tap the hat",
        "stdOdds": "1/100",
        "polyOdds": "1/50",
        "effectStandard": "Prestige Point Gain 1.10x",
        "effectGilded": "1.20x",
        "effectPoly": "1.40x",
        "gildGemCost": 1500,
        "gildTier": "poly_count"
      },
      {
        "id": "julk",
        "name": "Julk",
        "minObelisk": 15,
        "minWorld": 1,
        "requiresLabel": "OB 15",
        "howToObtain": "Tap \"Hide Maxed\" button in Card menu",
        "stdOdds": "1/250",
        "polyOdds": "1/100",
        "effectStandard": "Ore Sell Price 1.04x",
        "effectGilded": "1.08x",
        "effectPoly": "1.12x",
        "gildGemCost": 1500,
        "gildTier": "poly_count"
      },
      {
        "id": "buns",
        "name": "Buns",
        "minObelisk": 23,
        "minWorld": 1,
        "requiresLabel": "OB 23 (Stargazing)",
        "howToObtain": "Stargazing → info icon → tap transparent rainbow star (bottom-right)",
        "stdOdds": "1/50",
        "polyOdds": "1/50",
        "effectStandard": "Pet Quest Req -1%",
        "effectGilded": "-2%",
        "effectPoly": "-4%",
        "gildGemCost": 1500,
        "gildTier": "high"
      },
      {
        "id": "tap-tap",
        "name": "Tap Tap",
        "minObelisk": 37,
        "minWorld": 1,
        "requiresLabel": "OB 37 (Fishing)",
        "howToObtain": "Tap the Aquarium visualization",
        "stdOdds": "Tap",
        "polyOdds": "1/75",
        "effectStandard": "Fish Income Multi +1%",
        "effectGilded": "+2%",
        "effectPoly": "+4%",
        "gildGemCost": 1500,
        "gildTier": "high"
      },
      {
        "id": "fishing-rod",
        "name": "Fishing Rod",
        "minObelisk": 37,
        "minWorld": 1,
        "requiresLabel": "OB 37 + Dock 2",
        "howToObtain": "Tap Assign Fisher in Fishing menu",
        "stdOdds": "1/150",
        "polyOdds": "1/35",
        "effectStandard": "Fishing Rod Power 1.02x",
        "effectGilded": "1.05x",
        "effectPoly": "1.10x",
        "gildGemCost": 1500,
        "gildTier": "high"
      },
      {
        "id": "floor-73",
        "name": "Floor 73",
        "minObelisk": 42,
        "minWorld": 3,
        "requiresLabel": "World 3",
        "howToObtain": "Click Floor 73 on the floor select screen",
        "stdOdds": "1/73",
        "polyOdds": "1/7",
        "effectStandard": "Golden Floor Multi 1.02x",
        "effectGilded": "1.04x",
        "effectPoly": "1.06x",
        "gildGemCost": 1500,
        "gildTier": "high"
      },
      {
        "id": "bone",
        "name": "Bone",
        "minObelisk": 42,
        "minWorld": 3,
        "requiresLabel": "World 3",
        "howToObtain": "Jurassic Zone (F73–78), tap the Bone",
        "stdOdds": "1/100",
        "polyOdds": "1/50",
        "effectStandard": "Bomb Damage 1.05x",
        "effectGilded": "1.10x",
        "effectPoly": "1.15x",
        "gildGemCost": 1500,
        "gildTier": "high"
      },
      {
        "id": "vydn",
        "name": "Vydn",
        "minObelisk": 42,
        "minWorld": 3,
        "requiresLabel": "World 3",
        "howToObtain": "Construct → select Statue of Craftsmanship & leave open",
        "stdOdds": "1/200 / 5s",
        "polyOdds": "1/200 / 5s",
        "effectStandard": "Coal Capacity 1.04x",
        "effectGilded": "1.08x",
        "effectPoly": "1.12x",
        "gildGemCost": 1500,
        "gildTier": "skip"
      },
      {
        "id": "lute",
        "name": "Lute",
        "minObelisk": 64,
        "minWorld": 4,
        "requiresLabel": "World 4",
        "howToObtain": "Wonderland Zone (F103–108), tap Bunny",
        "stdOdds": "1/250",
        "polyOdds": "1/100",
        "effectStandard": "Rainbow Floor Multi +3%",
        "effectGilded": "+6%",
        "effectPoly": "+10%",
        "gildGemCost": 1500,
        "gildTier": "high"
      },
      {
        "id": "cookie-clicker",
        "name": "Cookie Clicker",
        "minObelisk": 64,
        "minWorld": 4,
        "requiresLabel": "World 4",
        "howToObtain": "Candyland Zone, tap \"IOM\" Cookie beside Relic bar",
        "stdOdds": "1/50",
        "polyOdds": "1/50",
        "effectStandard": "Wizard Loot Multi +1%",
        "effectGilded": "+2%",
        "effectPoly": "+4%",
        "gildGemCost": 1500,
        "gildTier": "high"
      }
    ]
  },
  "arcanistCatalog": {
    "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Progression_Guide",
    "unlockObelisk": 70,
    "floorRange": [
      121,
      132
    ],
    "requirements": [
      {
        "id": "bear-infernal",
        "label": "Bear Drone Infernal Card (mandatory; ideally all Drone Infernals)",
        "required": true
      },
      {
        "id": "bh-18",
        "label": "Black Hole Lv 18 (Hyperion Idol)",
        "required": true,
        "blackHoleLevel": 18
      },
      {
        "id": "bh-19",
        "label": "Black Hole Lv 19 (first Arcanist BH upgrade)",
        "required": true,
        "blackHoleLevel": 19
      },
      {
        "id": "dc-13-16",
        "label": "DC13 + DC16 completed (+5 Dwarf or +5 Butterfly from WQ19)",
        "required": true
      },
      {
        "id": "rhino-pet",
        "label": "Rhino Pet unlocked (pet index 15)",
        "required": true,
        "petIndex": 15
      }
    ],
    "manaPriorities": [
      {
        "id": "arcanist-mana-regen",
        "label": "Arcanist Mana Regen",
        "superStarIndex": 20,
        "priority": "critical"
      },
      {
        "id": "mana-capacity",
        "label": "Mana Capacity upgrades",
        "priority": "high"
      }
    ],
    "spells": [
      {
        "id": "blue-giant",
        "name": "Blue Giant",
        "superStarIndex": 21,
        "priority": "critical",
        "role": "Headline late-endgame burst spell; pair with active buff/drone windows."
      },
      {
        "id": "burst-multipliers",
        "name": "High-value burst / multiplier spells",
        "priority": "high",
        "role": "Cast after mana pool fills during active combo windows."
      },
      {
        "id": "filler-casts",
        "name": "Low-impact filler casts",
        "priority": "low",
        "role": "Avoid spamming if they starve mana for Blue Giant / burst windows."
      }
    ],
    "castRotation": [
      "Pool mana near cap while passive buffs and drones spin up.",
      "Trigger active drone, floor, and crit combo windows.",
      "Cast priority burst spells starting with Blue Giant (SS[21]) once unlocked.",
      "Rebuild mana during cooldowns or offline time instead of draining on filler casts."
    ]
  },
  "droneCoalCatalog": {
    "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Progression_Guide",
    "postDio5Priority": [
      {
        "rank": 1,
        "id": "coal-production",
        "name": "Coal Production",
        "note": "Top priority after Dionysus Idol Lv 5; speeds every downstream drone/generator goal."
      },
      {
        "rank": 2,
        "id": "drone-suit-upgrade-cap",
        "name": "Drone Suit Upgrade Cap",
        "note": "Unlocks higher suit upgrade ceilings."
      },
      {
        "rank": 3,
        "id": "fuel-duration",
        "name": "Fuel Duration",
        "note": "Extends active fuel uptime per run."
      },
      {
        "rank": 4,
        "id": "fuel-save-chance",
        "name": "Fuel Save Chance",
        "note": "Reduces effective fuel burn rate."
      },
      {
        "rank": 5,
        "id": "coal-capacity",
        "name": "Coal Capacity (as needed)",
        "note": "Only level as needed to prevent overnight/offline capping."
      }
    ],
    "generatorMilestones": [
      {
        "level": 16,
        "phase": "Mid-W3 (OB42-59)",
        "gemCost": null,
        "note": "Stabilizes mid-W3 coal income."
      },
      {
        "level": 20,
        "phase": "Late-W3 (OB42-59)",
        "gemCost": null,
        "note": "Parallel goal with W3 Stargazing and Arch completion."
      },
      {
        "level": 24,
        "phase": "OB60-65",
        "gemCost": 62555,
        "note": "Lv 22→24 segment (62,555 gems)."
      },
      {
        "level": 28,
        "phase": "OB60-65",
        "gemCost": 458945,
        "note": "Lv 24→28 segment (458,945 gems)."
      },
      {
        "level": 29,
        "phase": "OB60-65",
        "gemCost": 284045,
        "note": "Lv 29 single level (284,045 gems)."
      },
      {
        "level": 30,
        "phase": "OB60-65",
        "gemCost": 426070,
        "note": "Lv 30 single level (426,070 gems); Lv 22→30 total = 1,231,615 gems. Keep D2T2 Elixir active for 3x coal gen."
      }
    ],
    "gen22To30TotalGems": 1231615
  },
  "blackHoleCatalog": {
    "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Progression_Guide",
    "unlockObelisk": 60,
    "unlockSuperStarIndex": 12,
    "milestones": [
      {
        "level": 7,
        "reward": "+5 Orion / Draco",
        "note": "First major star ceiling boost.",
        "stars": [
          "orion",
          "draco"
        ]
      },
      {
        "level": 12,
        "reward": "Mr. Nibbles Cap +2",
        "note": "Breaks the 308/310 Butterfly Pet wall (alt: Storm Serpent D9T1)."
      },
      {
        "level": 14,
        "reward": "W4 Monument Recommended",
        "note": "Recommended BH level before World 4 Monument (OB64)."
      },
      {
        "level": 15,
        "reward": "+40 Scorpio",
        "note": "Large Scorpio star level jump.",
        "stars": [
          "scorpio"
        ]
      },
      {
        "level": 18,
        "reward": "Hyperion Idol",
        "note": "Unlocks/prepares Hyperion Idol (idol index 30) for OB70.",
        "idolIndex": 30
      },
      {
        "level": 19,
        "reward": "First Arcanist BH Upgrade",
        "note": "First Arcanist-specific Black Hole upgrade (OB70+)."
      }
    ]
  },
  "divineRelicsCatalog": {
    "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Progression_Guide",
    "baseRateLabel": "1/25,000",
    "baseRateDenominator": 25000,
    "targetRateLabel": "1/12,000–15,000",
    "targetRateRange": [
      12000,
      15000
    ],
    "recommendedChestsMin": 100000,
    "recommendedChestsComfort": 200000,
    "post10Priorities": [
      {
        "rank": 1,
        "name": "Supernova Multipliers",
        "priority": "critical",
        "note": "Top post-10 Divine target for star scaling."
      },
      {
        "rank": 2,
        "name": "Rainbow Floor Multi +20%",
        "priority": "high",
        "note": "Strong ore/bar farming multiplier."
      },
      {
        "rank": 3,
        "name": "Fishing Ticks",
        "priority": "high",
        "note": "Accelerates fishing progression."
      }
    ],
    "avoid": [
      {
        "name": "Rainbow Floor Chance +1%",
        "note": "Keep as low as possible unless specifically grinding bars."
      }
    ]
  },
  "eventsGiftsCatalog": {
    "sourceUrl": "https://shminer.miraheze.org/wiki/Guides/Events_Guide",
    "reworkVersion": "V2.2.61",
    "giftHoldObelisk": 60,
    "giftHoldMultiplier": 20,
    "giftHoldNote": "Gifts become 20x better at OB60 — hold them until OB60 whenever possible.",
    "waveMilestones": [
      {
        "wave": 50,
        "reward": "Miner + Lootbug Skins"
      },
      {
        "wave": 100,
        "reward": "Bag Skin + Corruption prestige (refunds 1,350 gems + Gifts)"
      }
    ],
    "lowBudgetGems": {
      "coinIncome": 495,
      "fiveBoons": 1500,
      "total": 1995,
      "note": "Skip Auto-Refining on Run 1 (mandatory on Corrupted Run). First-run max = 1,333 Gem Bars (19,995 gems)."
    },
    "snowflakeOrder": "Golden Chance x4 → Golden Multi x1 → alternate to 8/5 → Rainbow Chance to 11/8/3 → Rainbow Multi to 11/8/5/2 (optional 15/10/10/7)."
  }
};
