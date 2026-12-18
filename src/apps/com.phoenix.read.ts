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
      // 原整合订阅还有一条「[text="选集"][visibleToUser=false] => 每5秒上滑」的启发式规则,
      // 正常短剧播放时选集节点也可能不可见, 会误伤正常剧集, 故移除, 只保留下方精准规则。
      desc: '仅当出现[上滑继续观看短剧]广告提示时上滑',
      fastQuery: true,
      activityIds: [
        'com.dragon.read.component.shortvideo.impl.ShortSeriesActivity',
        'com.dragon.read.component.shortvideo.impl.fullscreen.ShortSeriesLandActivity',
        'com.dragon.read.pages.main.MainFragmentActivity',
      ],
      rules: [
        {
          key: 1,
          name: '读秒结束后[上滑]',
          swipeArg: {
            start: { x: 'screenWidth/2', y: 'screenHeight * 0.7' },
            end: { x: 'screenWidth/2', y: 'screenHeight * 0.3' },
            duration: 200,
          },
          // 同一读秒广告存在两种文案: 「上滑继续观看短剧」和「上滑继续看短剧」
          matches:
            '([text="上滑继续观看短剧"][visibleToUser=true]) || ([text="上滑继续看短剧"][visibleToUser=true])',
          snapshotUrls: 'https://i.gkd.li/i/32430183',
          excludeSnapshotUrls: 'https://i.gkd.li/i/32430193',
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
