'use strict';

/**
 * Node stand-in of getAccessUDIDInfo in
 * ohos/src/main/ets/components/plugin/DeviceInfoPlusOhosPlugin.ets
 *
 * Every path must complete MethodResult. deviceInfo.serial / deviceInfo.udid
 * require ohos.permission.sec.ACCESS_UDID and throw BusinessError on normal apps.
 */
function getAccessUDIDInfo(deviceInfo, result) {
  try {
    const infoMap = {};
    infoMap.serial = deviceInfo.serial;
    infoMap.udid = deviceInfo.udid;
    result.success(infoMap);
  } catch (e) {
    const code = e && e.code !== undefined && e.code !== null ? String(e.code) : 'unknown';
    const message = e && e.message ? e.message : String(e);
    result.error(code, message);
  }
}

module.exports = { getAccessUDIDInfo };
