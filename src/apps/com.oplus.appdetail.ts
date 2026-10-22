import { defineGkdApp } from '@gkd-kit/define';

export default defineGkdApp({
  id: 'com.oplus.appdetail',
  name: 'OPPO/一加应用安装器',
  groups: [
    {
      key: 1,
      name: '功能类-自动勾选已知悉风险',
      fastQuery: true,
      actionMaximum: 1,
      rules: [
        {
          key: 0,
          name: '点击[已知悉风险]',
          activityIds: ['.modelv2.parsing.PackageParsingV2Activity'],
          matches: '[vid="checkbox_risk_aware"][text="已知悉风险"]',
          snapshotUrls: ['https://i.gkd.li/i/33802524'],
        },
      ],
    },
    {
      key: 2,
      name: '功能类-关闭安装增强防护',
      fastQuery: true,
      actionMaximum: 1,
      rules: [
        {
          key: 0,
          name: '点击[取消]',
          activityIds: ['.model.finish.InstallFinishActivity'],
          matches: '[text="取消"]',
          snapshotUrls: ['https://i.gkd.li/i/31070113'],
        },
      ],
    },
  ],
});
