# 五代十国 · 雪锁雄关

双击 **雪锁雄关-双击试玩.html**，或打开同目录的 **index.html**。用支持 WebGL 2 的 Chrome 或 Edge，建议横屏并开启硬件加速。全程离线，无需启动服务。单文件可以单独移动。源码入口要和 assets、vendor 及本目录的 JS 和 CSS 放在一起。

乾祐二年，孤身守关。四阵共 62 名敌人，第四阵含镇关将。先追弩手，看到红色范围快收满时闪身，争取反斩。绿色菱晶可补血和怒气。

| 动作 | 鼠标或触屏 | 键盘 |
|---|---|---|
| 走位 | 点地自动跑到落点，点人追击，近身自动三连斩 | WASD 或方向键 |
| 蓄力横斩 | 按住，亮金圈后松开。蓄力时拖动可以瞄准 | 按住 J 再松开 |
| 闪身 | 双击方向、右键或点闪身 | 空格 |
| 穿阵突袭 | 向目标方向快速划过 | 与闪身共用冷却 |
| 破阵 | 怒气充满后点右下角 | E |
| 视角 | 默认均衡，另有近身和全局 | V |
| 暂停、音效 | 右上角 | Esc、M |

留意弩手的虚线、刀兵的扇形和重锤的落点。将领会跃击，半血后普通锤击会追加一次追砸。切出窗口自动暂停，可继续或重新开战。

## 资源与选择依据

- [Seahill Troops](https://seehiong.itch.io/seahill-troops) 的作者为 See Hiong，Seahill Studio。对照渲染了 5 档中国步兵、5 档远程兵和斥候。完整模型适合远景，但直筒肢体和近身动作不适合这一关。从 chinese_infantry_T3、chinese_infantry_T5、chinese_ranged_T1 提取并调整了盔帽网格，保存在 assets/helms.js，授权见 assets/SEAHILL-CC0.txt。
- [Ancient Chinese generals](https://sketchfab.com/3d-models/ancient-chinese-generals-bee0c0a3b6fa482dafe75726fb86b1eb) 的背旗轮廓鲜明，公开信息未提供战斗动作。[Wong Tong Po](https://sketchfab.com/3d-models/wong-tong-po-rigged-e23bb9d60e2c457c90f60983bd16e6b0) 约 34.8 万三角面，群战负担较大。[Low Poly Samurai](https://sketchfab.com/3d-models/low-poly-samurai-bec50fd414ed4f99abb28e501e9fffdd) 和 [Warrior RPG LowPoly](https://sketchfab.com/3d-models/warrior-rpg-lowpoly-d9666d3f7005478d8fcbb65285ab0191) 服装与时代风格不符。只看了预览和规格，均未引入游戏。
- [Chinese Warrior](https://www.fab.com/listings/aa8154f7-a4bb-4696-8b9b-40a3b1e34fd7) 偏写实，使用虚幻骨骼，未购买。现版用自制人体和兵器分件，按挥刀方向计算手臂姿态。可继续升级面部、跑步和重心转移。
- assets/snow.js 是本次生成的原创雪地画面。城关、飘旗、动态光影、刀光、战斗痕迹由本地程序绘制。参考视频仅用于本地观察，游戏未嵌入视频、原声或其他游戏文件。音效沿用并调整已有的合成音效。
- Three.js 沿用项目 vendor 版本，见 vendor/THREE-LICENSE.txt。assets/models 保留旧版资源，新入口不加载它们。

## 开发与恢复

- warrior.js 管人物和姿态，pass.js 管场地和镜头，fight.js 管输入、战斗、特效和界面。执行 `node pack.cjs` 可重新导出单文件。
- 在有 Node.js、Playwright 和 Chrome 的环境，运行 `node review/show.cjs index.html controls.cjs` 测操作，`node review/show.cjs index.html sim.cjs` 测四阵，`node review/show.cjs index.html play.cjs` 生成战斗截图。触屏模拟用 TOUCH=1、W=844、H=390 环境变量和 mobile.cjs。模拟推进游戏时间，不代表真机帧率和人类通关时间。
- 旧三关、祝福选择与双难度留在 v3.0-3d，当前版本专注一场战斗。要并排恢复旧版，执行 `git worktree add --detach ../ashes-v3 v3.0-3d`。

## v4.1 动作和镜头

- 默认视角拉远，V 仍可从均衡切换到近身、全局。相机只跟随位移，取消人物朝向带动的镜头偏转、命中震屏和推拉。移动范围较小时视点保持稳定。
- motion.js 控制横斩、回撩、重斩、破阵、闪身和突袭。上一次收刀姿势传给下一刀，前臂按握刀目标反算，刀尖实际走过的位置形成轨迹。命中有独立的挥动、撞击和短促金属余音。受击红边和闪白减弱。
- 重击、反斩、破阵或穿阵突袭完成击杀时，刀兵、弩手与镇关将可能分离一侧带甲前臂。持械侧连带兵器，最多保留 9 件，约 2.55 秒回收。普通刀击和一般重锤兵保留完整倒地。
- 用玩家提供的 Switch 版录像作动作参照，本地解码从 01:04 到片尾共 2,305 帧。光流估计主要背景的变化，核对约 01:10、01:12 和 01:23 的连续画面与混合音轨能量。原作会短暂冲击和变焦。基于眩晕反馈，此版保留局部受击反馈，禁用自动镜头冲击。未把录像、原声或截图放入游戏。

### 复核

在 1280×720、每秒 60 次计算的合成测试中，模拟每 0.4 秒转向和重击，固定角色位置时，场景固定点最大相邻帧位移从 13.67 像素降到 0。相同水平往返运动时，单帧位移变化量的均方根从 5.125 降到 0.192 像素。角色中心参考高度按相同的世界坐标标尺投影，从 82.24 降到 62.17 像素，此数值不含姿态、发饰与刀具变化。以上测量反映指定输入下的相机行为，不能代表设备帧率和个人舒适度。

- `node review/show.cjs index.html stability.cjs` 测镜头。将 index.html 改为旧版单文件路径，可获取旧数据。
- `node review/show.cjs index.html contact.cjs` 测挥刀前不扣血、轻击完整倒地、重击和突袭分离、触地与回收。
- `node review/show.cjs index.html sim.cjs` 固定种子模拟，追击、破阵并避锤的路线击败 62 人。controls.cjs 的 11 项输入检查和横屏触摸模拟均通过。
- 战斗预览为 960×540，6 秒，按 30 帧每秒用离线试玩版逐帧渲染。使用模拟输入，合成游戏自身的音效，隐藏外围操作栏，保留敌人血条和伤害数字。回放工具 review/demo.cjs 输出到 review/film，需先建立该目录并设置 W=960 和 H=540。
