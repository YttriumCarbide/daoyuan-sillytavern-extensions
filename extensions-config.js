/*
 * 道渊扩展目录配置
 * ------------------------------------------------------------
 * 推荐使用“配置工具.html”修改本文件，不需要手写代码。
 * 如果手动修改：只改引号里的文字，不要删除逗号、引号或括号。
 * 图片展示：把图片直链粘贴到 images 数组，每行一个；空数组 [] 表示不展示图片。
 */
window.EXTENSION_CATALOG = {
  site: {
    title: "道渊",
    subtitle: "酒馆扩展集",
    eyebrow: "SILLYTAVERN FAN COLLECTION",
    headline: "一卷世界，",
    highlight: "数段新章。",
    intro: "为酒馆玩家整理的东方幻想二创扩展集。无需解压，选择需要的世界书与助手脚本，下载后直接导入。",
    slogan: "山河有界，故事无疆",
    defaultAuthor: "图灵机的柏拉图",
    aboutTitle: "写给同样喜欢\n扩写世界的人",
    about: [
      "本页收录的内容是面向酒馆玩家的非官方二创扩展，由图灵机的柏拉图整理与制作。",
      "如在使用中遇到兼容、导入或内容问题，请前往本项目的 GitHub 仓库反馈。请尊重相关原作与创作者权益，勿将本合集用于商业用途。"
    ]
  },

  extensions: [
    {
      name: "洛阳扩展",
      version: "1.01",
      author: "图灵机的柏拉图",
      category: "地域",
      symbol: "洛",
      theme: "jade",
      description: "铺开洛阳城的地点与场景设定，搭配地点控制助手，让角色在城中探索时更连贯、更有层次。",
      tags: ["地点", "城市", "探索"],
      images: [],
      files: [
        {
          label: "下载世界书",
          type: "worldbook",
          url: "./洛阳扩展/洛阳扩展.json",
          note: "洛阳扩展.json · 约 73 KB"
        },
        {
          label: "下载助手脚本",
          type: "script",
          url: "./洛阳扩展/洛阳地点控制助手.json",
          note: "洛阳地点控制助手.json · 约 3 KB"
        }
      ]
    },
    {
      name: "蜀山扩展",
      version: "2.0",
      author: "图灵机的柏拉图",
      category: "门派",
      symbol: "蜀",
      theme: "mist",
      description: "补充蜀山相关的门派、场景与冒险资料，并通过配套助手增强游玩时的状态与流程控制。",
      tags: ["修仙", "门派", "冒险"],
      images: [],
      files: [
        {
          label: "下载世界书",
          type: "worldbook",
          url: "./蜀山扩展/蜀山扩展2.0.json",
          note: "蜀山扩展2.0.json · 约 123 KB"
        },
        {
          label: "下载助手脚本",
          type: "script",
          url: "./蜀山扩展/酒馆助手脚本-蜀山扩展助手1.1.json",
          note: "蜀山扩展助手1.1.json · 约 9 KB"
        }
      ]
    },
    {
      name: "合欢宗扩展",
      version: "1.0",
      author: "图灵机的柏拉图",
      category: "门派",
      symbol: "欢",
      theme: "rose",
      description: "围绕合欢宗与百花谷补充门派资料和地点体验，配套地点控制助手用于推进对应场景。",
      tags: ["百花谷", "门派", "地点"],
      images: [],
      files: [
        {
          label: "下载世界书",
          type: "worldbook",
          url: "./合欢宗扩展/合欢宗扩展.json",
          note: "合欢宗扩展.json · 约 107 KB"
        },
        {
          label: "下载助手脚本",
          type: "script",
          url: "./合欢宗扩展/酒馆助手脚本-百花谷地点控制助手.json",
          note: "百花谷地点控制助手.json · 约 5 KB"
        }
      ]
    },
    {
      name: "万年仇怨",
      version: "1.0",
      author: "图灵机的柏拉图",
      category: "剧情",
      symbol: "仇",
      theme: "amber",
      description: "以跨越万年的恩怨为核心补充背景与境界资料，配套境界控制助手帮助维持修行进度。",
      tags: ["剧情", "境界", "修仙"],
      images: [],
      files: [
        {
          label: "下载世界书",
          type: "worldbook",
          url: "./万年仇怨/万年仇怨.json",
          note: "万年仇怨.json · 约 121 KB"
        },
        {
          label: "下载助手脚本",
          type: "script",
          url: "./万年仇怨/万年仇怨境界控制助手.json",
          note: "万年仇怨境界控制助手.json · 约 6 KB"
        }
      ]
    }
  ]
};
