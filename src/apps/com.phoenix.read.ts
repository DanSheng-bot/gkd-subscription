import { defineGkdApp } from '@gkd-kit/define';

// 规则来源: 整合订阅 dlzbm/gkd-merged-subscription (聚合 ganlinte、AIsouler 等)
// 红果免费短剧 = 番茄小说同一家族应用, 短剧播放包名沿用 com.dragon.read.*
// 快照审查: https://i.gkd.li/
export default defineGkdApp({
  id: 'com.phoenix.read',
  name: '红果免费短剧',
  groups: [
    {
      key: 0,
      name: '功能类-读秒结束后[上滑]跳过短剧广告',
      /*
       * 广告提示「上滑继续看短剧」是播放器自绘在视频画面上的, 不在无障碍节点树里,
       * 因此 text= 选择器匹配不到 (已由快照 1797568601283 证实: 全部 326 节点无该文案)。
       * 改用界面结构差异区分广告态/正常播放态 (对比快照 1797568601283 与 1797569178191):
       *   广告态: 视频用全屏 TextureView(0,0 1080x2110) 且「选集」全部不可见
       *   正常态: 视频用 SurfaceView, 且当前集的「选集」可见(ViewPager 预加载的下一集选集不可见,
       *           这正是旧规则 [text="选集"][visibleToUser=false] 误伤正常剧集的原因)
       * 用「全屏 TextureView 可见」+「选集不可见」双条件锁定广告态。
       */
      desc: '广告读秒结束后[上滑]切换下一集',
      fastQuery: true,
      activityIds:
        'com.dragon.read.component.shortvideo.impl.ShortSeriesActivity',
      rules: [
        {
          key: 1,
          name: '读秒结束后[上滑]',
          swipeArg: {
            start: { x: 'screenWidth/2', y: 'screenHeight * 0.7' },
            end: { x: 'screenWidth/2', y: 'screenHeight * 0.3' },
            duration: 200,
          },
          actionCd: 6000,
          // 全屏视频用 TextureView 渲染(广告), 正常短剧用 SurfaceView;
          // 再加「选集」不可见排除正常播放页, 避免误伤
          matches: 'TextureView[visibleToUser=true][width>1000][height>1500]',
          excludeMatches: '[text="选集"][visibleToUser=true]',
          exampleUrls: 'https://e.gkd.li/248c4c7b-469c-459b-a489-23c123f35766',
        },
      ],
    },
    {
      key: 1,
      name: '局部广告-阅读-底部卡片广告',
      desc: '先点击关闭按钮, 再点击[关闭此广告]',
      fastQuery: true,
      activityIds: 'com.dragon.read.reader.ui.ReaderActivity',
      rules: [
        {
          key: 1,
          actionDelay: 200,
          matches:
            'ImageView < @ViewGroup <3 ViewGroup[childCount=5] <n * <n * <n * <n * <n * <n * <n * <n * <n * <n [id="com.phoenix.read:id/root_view"]',
          snapshotUrls: 'https://i.gkd.li/i/27986281',
        },
        {
          preKeys: [1],
          matches: 'TextView[text="关闭此广告"]',
          snapshotUrls: 'https://i.gkd.li/i/28024153',
        },
      ],
    },
    {
      key: 2,
      name: '全屏广告-阅读-视频广告',
      desc: '左滑翻页跳过广告',
      fastQuery: true,
      activityIds: 'com.dragon.read.reader.ui.ReaderActivity',
      rules: [
        {
          matches: '[text="点击关闭广告并退出小说"][visibleToUser=true]',
          excludeMatches: '[text$="秒后，继续阅读下一页"]',
          forcedTime: 3600000,
          action: 'swipe',
          swipeArg: {
            start: { x: 'screenWidth*0.8', y: 'screenHeight/2' },
            end: { x: 'screenWidth*0.2', y: 'screenHeight/2' },
            duration: 300,
          },
          snapshotUrls: 'https://i.gkd.li/i/27988263',
          excludeSnapshotUrls: [
            'https://i.gkd.li/i/27988163',
            'https://i.gkd.li/i/28187435',
            'https://i.gkd.li/i/28187442',
          ],
        },
      ],
    },
  ],
});
