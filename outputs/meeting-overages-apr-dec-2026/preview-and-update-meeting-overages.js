// WoNoV | Internal meeting credit overages | 1 April to 1 December 2026 (India time)
// Run in mongosh against WonoUserData. The script previews by default.
// To apply, set APPLY_CHANGES to true in a copy and run that copy after reviewing the preview.
// The write is transactional and aborts if any expected snapshot no longer matches.
const APPLY_CHANGES = false;
const EXPECTED_DATABASE = "WonoUserData";

const data = {
  "meetings": [
    {
      "id": "6a339c0b6d960e7f6ce74e3d",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-06",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-06-19T06:45:29.759Z",
      "creditsUsed": 3.0,
      "overageCredits": 2.0,
      "base": 750.0,
      "gst": 135.0,
      "total": 885.0
    },
    {
      "id": "6a43795f757d1d5ef50ec58a",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-06",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-06-30T13:40:58.136Z",
      "creditsUsed": 2.0,
      "overageCredits": 2.0,
      "base": 750.0,
      "gst": 135.0,
      "total": 885.0
    },
    {
      "id": "6a61d4ed39109f5afeb635e9",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-07",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-07-23T13:16:18.412Z",
      "creditsUsed": 3.0,
      "overageCredits": 1.0,
      "base": 375.0,
      "gst": 67.5,
      "total": 442.5
    },
    {
      "id": "6a69b756ed5319a112b5a178",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-07",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-07-30T07:21:07.721Z",
      "creditsUsed": 4.0,
      "overageCredits": 4.0,
      "base": 1500.0,
      "gst": 270.0,
      "total": 1770.0
    },
    {
      "id": "6a8d929b09b7d385229f654b",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-08",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-08-27T04:23:17.143Z",
      "creditsUsed": 8.0,
      "overageCredits": 4.17,
      "base": 1563.75,
      "gst": 281.48,
      "total": 1845.23
    },
    {
      "id": "6a8ff96b5f45e2a0c9cfbd16",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-08",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-08-27T13:05:58.717Z",
      "creditsUsed": 7.0,
      "overageCredits": 7.0,
      "base": 2625.0,
      "gst": 472.5,
      "total": 3097.5
    },
    {
      "id": "6a952c6b525ebe1c74b56552",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-08",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-08-31T12:09:03.584Z",
      "creditsUsed": 8.0,
      "overageCredits": 8.0,
      "base": 3000.0,
      "gst": 540.0,
      "total": 3540.0
    },
    {
      "id": "6a95490370cab523fb6de173",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-08",
      "room": "67aeea9cd66dbd1992ce1df4",
      "status": "Completed",
      "updatedAt": "2026-08-31T10:36:24.133Z",
      "creditsUsed": 1.0,
      "overageCredits": 1.0,
      "base": 500.0,
      "gst": 90.0,
      "total": 590.0
    },
    {
      "id": "6abb420d45da04f82cf97f25",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-09",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-09-29T07:18:02.342Z",
      "creditsUsed": 3.0,
      "overageCredits": 1.33,
      "base": 498.75,
      "gst": 89.78,
      "total": 588.53
    },
    {
      "id": "6abcd9220bff62d2906b61db",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-09",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-09-30T12:04:14.093Z",
      "creditsUsed": 4.0,
      "overageCredits": 4.0,
      "base": 1500.0,
      "gst": 270.0,
      "total": 1770.0
    },
    {
      "id": "6ad5aae87818ddfa49b774d7",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-10",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-10-19T08:40:48.121Z",
      "creditsUsed": 8.0,
      "overageCredits": 5.0,
      "base": 1875.0,
      "gst": 337.5,
      "total": 2212.5
    },
    {
      "id": "6adef801bf13437de1e72b88",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-10",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-10-26T10:06:23.055Z",
      "creditsUsed": 7.5,
      "overageCredits": 7.5,
      "base": 2812.5,
      "gst": 506.25,
      "total": 3318.75
    },
    {
      "id": "6ae03c532d1ee51cfc30367d",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-10",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-10-27T07:35:43.063Z",
      "creditsUsed": 1.0,
      "overageCredits": 1.0,
      "base": 375.0,
      "gst": 67.5,
      "total": 442.5
    },
    {
      "id": "6ae05f432c4732e1573f2271",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-10",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-10-27T11:12:48.287Z",
      "creditsUsed": 4.0,
      "overageCredits": 4.0,
      "base": 1500.0,
      "gst": 270.0,
      "total": 1770.0
    },
    {
      "id": "6ae2f0a2c79f55f2912cc919",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-10",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-10-29T11:05:58.556Z",
      "creditsUsed": 6.0,
      "overageCredits": 6.0,
      "base": 2250.0,
      "gst": 405.0,
      "total": 2655.0
    },
    {
      "id": "6af40fa65503703e852ca9c8",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-11",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-11-11T11:58:48.621Z",
      "creditsUsed": 9.0,
      "overageCredits": 1.0,
      "base": 375.0,
      "gst": 67.5,
      "total": 442.5
    },
    {
      "id": "6af6b4f3e0c583c824378e50",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-11",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-11-13T09:35:48.164Z",
      "creditsUsed": 5.0,
      "overageCredits": 5.0,
      "base": 1875.0,
      "gst": 337.5,
      "total": 2212.5
    },
    {
      "id": "6afc1241dda98ff8f70f34e8",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-11",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-11-17T10:57:46.486Z",
      "creditsUsed": 4.0,
      "overageCredits": 4.0,
      "base": 1500.0,
      "gst": 270.0,
      "total": 1770.0
    },
    {
      "id": "6afd6cd650c7eda9f6a29451",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-11",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-11-18T12:29:36.073Z",
      "creditsUsed": 5.0,
      "overageCredits": 5.0,
      "base": 1875.0,
      "gst": 337.5,
      "total": 2212.5
    },
    {
      "id": "6b0669d7ca2b8d57111daecc",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-11",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-11-25T11:22:38.572Z",
      "creditsUsed": 4.0,
      "overageCredits": 4.0,
      "base": 1500.0,
      "gst": 270.0,
      "total": 1770.0
    },
    {
      "id": "6a321c6026aa3b2c7c227da6",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f79e",
      "month": "2026-06",
      "room": "69aa672bafbb8ab203f0472d",
      "status": "Completed",
      "updatedAt": "2026-06-18T04:33:44.425Z",
      "creditsUsed": 8.5,
      "overageCredits": 7.5,
      "base": 3750.0,
      "gst": 675.0,
      "total": 4425.0
    },
    {
      "id": "6a50e8dd3b5bacbd5fc55cab",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f79e",
      "month": "2026-07",
      "room": "69aa672bafbb8ab203f0472d",
      "status": "Completed",
      "updatedAt": "2026-07-13T12:14:42.254Z",
      "creditsUsed": 8.5,
      "overageCredits": 0.5,
      "base": 250.0,
      "gst": 45.0,
      "total": 295.0
    },
    {
      "id": "6a0edd6fdfb836d38fac1a61",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-05",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-05-21T13:13:41.613Z",
      "creditsUsed": 10.0,
      "overageCredits": 4.99,
      "base": 1559.38,
      "gst": 280.69,
      "total": 1840.07
    },
    {
      "id": "6a0fe150783aca3d8b1f4d7f",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-05",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-05-22T06:37:58.197Z",
      "creditsUsed": 6.33,
      "overageCredits": 6.33,
      "base": 1978.13,
      "gst": 356.06,
      "total": 2334.19
    },
    {
      "id": "6a3263688f51b80e69c67e98",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-06",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-06-18T04:34:05.292Z",
      "creditsUsed": 12.0,
      "overageCredits": 10.08,
      "base": 3150.0,
      "gst": 567.0,
      "total": 3717.0
    },
    {
      "id": "6a3a351ffbf357f6eacaea94",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-06",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-06-23T11:07:35.498Z",
      "creditsUsed": 2.0,
      "overageCredits": 2.0,
      "base": 625.0,
      "gst": 112.5,
      "total": 737.5
    },
    {
      "id": "6a3b9a56eb6578e003f6f965",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-06",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-06-24T11:15:52.019Z",
      "creditsUsed": 4.0,
      "overageCredits": 4.0,
      "base": 1250.0,
      "gst": 225.0,
      "total": 1475.0
    },
    {
      "id": "6a3cb71af2f775a06a3ad04a",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-06",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-06-25T13:09:08.460Z",
      "creditsUsed": 12.0,
      "overageCredits": 12.0,
      "base": 3750.0,
      "gst": 675.0,
      "total": 4425.0
    },
    {
      "id": "6a3dfec23003045b0e48e264",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-06",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-06-26T07:30:07.788Z",
      "creditsUsed": 5.0,
      "overageCredits": 5.0,
      "base": 1562.5,
      "gst": 281.25,
      "total": 1843.75
    },
    {
      "id": "6a3e35e3544fc6312aab203e",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-06",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-06-26T12:12:24.310Z",
      "creditsUsed": 6.0,
      "overageCredits": 6.0,
      "base": 1875.0,
      "gst": 337.5,
      "total": 2212.5
    },
    {
      "id": "6a3e5f9c99eb829288a6d1a3",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-06",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-06-26T12:12:21.853Z",
      "creditsUsed": 2.0,
      "overageCredits": 2.0,
      "base": 625.0,
      "gst": 112.5,
      "total": 737.5
    },
    {
      "id": "6a4209763a1164085fd7926e",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-06",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-06-29T09:32:06.187Z",
      "creditsUsed": 4.0,
      "overageCredits": 4.0,
      "base": 1250.0,
      "gst": 225.0,
      "total": 1475.0
    },
    {
      "id": "6a4e241359e9f057fcb876e2",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-07-09T05:50:17.997Z",
      "creditsUsed": 22.0,
      "overageCredits": 9.0,
      "base": 2812.5,
      "gst": 506.25,
      "total": 3318.75
    },
    {
      "id": "6a4f3584f878627358f69af0",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-07-09T11:37:32.475Z",
      "creditsUsed": 5.0,
      "overageCredits": 5.0,
      "base": 1562.5,
      "gst": 281.25,
      "total": 1843.75
    },
    {
      "id": "6a547740813025c76e5d3e2b",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-07-13T12:14:38.255Z",
      "creditsUsed": 10.0,
      "overageCredits": 10.0,
      "base": 3125.0,
      "gst": 562.5,
      "total": 3687.5
    },
    {
      "id": "6a5605eb7050eb3865636d1a",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "room": "67aee763d66dbd1992ce1dad",
      "status": "Completed",
      "updatedAt": "2026-07-15T04:13:53.671Z",
      "creditsUsed": 0.5,
      "overageCredits": 0.5,
      "base": 250.0,
      "gst": 45.0,
      "total": 295.0
    },
    {
      "id": "6a561ebf99ad365c43055e9c",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-07-15T04:13:53.168Z",
      "creditsUsed": 2.0,
      "overageCredits": 2.0,
      "base": 625.0,
      "gst": 112.5,
      "total": 737.5
    },
    {
      "id": "6a571b6d3b155bd2ab5590b2",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-07-15T10:48:10.240Z",
      "creditsUsed": 35.33333333333333,
      "overageCredits": 35.33,
      "base": 11040.63,
      "gst": 1987.31,
      "total": 13027.94
    },
    {
      "id": "6a585b0179999c54ecf15169",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-07-16T07:15:52.625Z",
      "creditsUsed": 6.0,
      "overageCredits": 6.0,
      "base": 1875.0,
      "gst": 337.5,
      "total": 2212.5
    },
    {
      "id": "6a58bbe3d984b36baae9017f",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-07-17T04:26:09.319Z",
      "creditsUsed": 5.33,
      "overageCredits": 5.33,
      "base": 1665.63,
      "gst": 299.81,
      "total": 1965.44
    },
    {
      "id": "6a59f5893aecc4a103074e68",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-07-17T11:29:30.586Z",
      "creditsUsed": 4.0,
      "overageCredits": 4.0,
      "base": 1250.0,
      "gst": 225.0,
      "total": 1475.0
    },
    {
      "id": "6a5daa430637a8ea60279c68",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "room": "67aeec23d66dbd1992ce1e15",
      "status": "Completed",
      "updatedAt": "2026-07-20T11:07:28.783Z",
      "creditsUsed": 4.0,
      "overageCredits": 4.0,
      "base": 1500.0,
      "gst": 270.0,
      "total": 1770.0
    },
    {
      "id": "6a5dc5907a6b4fd32895e989",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "room": "67aee78fd66dbd1992ce1db2",
      "status": "Completed",
      "updatedAt": "2026-07-20T11:06:42.865Z",
      "creditsUsed": 2.0,
      "overageCredits": 2.0,
      "base": 750.0,
      "gst": 135.0,
      "total": 885.0
    },
    {
      "id": "6a5f470aeb89d19acfacc527",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-07-21T11:13:24.732Z",
      "creditsUsed": 2.0,
      "overageCredits": 2.0,
      "base": 625.0,
      "gst": 112.5,
      "total": 737.5
    },
    {
      "id": "6a605a36fb90ad5f56e3d0af",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-07-22T06:41:47.497Z",
      "creditsUsed": 2.0,
      "overageCredits": 2.0,
      "base": 625.0,
      "gst": 112.5,
      "total": 737.5
    },
    {
      "id": "6a86dd2ff007e05d96327ecf",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-08",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-08-21T07:53:14.028Z",
      "creditsUsed": 6.0,
      "overageCredits": 3.67,
      "base": 1146.88,
      "gst": 206.44,
      "total": 1353.32
    },
    {
      "id": "6a87e85d801ea9db2366ca8b",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-08",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-08-21T07:02:11.404Z",
      "creditsUsed": 6.0,
      "overageCredits": 6.0,
      "base": 1875.0,
      "gst": 337.5,
      "total": 2212.5
    },
    {
      "id": "6a880129fdbc18186c51873b",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-08",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-08-21T08:01:12.582Z",
      "creditsUsed": 2.0,
      "overageCredits": 2.0,
      "base": 625.0,
      "gst": 112.5,
      "total": 737.5
    },
    {
      "id": "6a8bde7135c0e290fe93f973",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-08",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-08-24T06:03:41.501Z",
      "creditsUsed": 6.0,
      "overageCredits": 6.0,
      "base": 1875.0,
      "gst": 337.5,
      "total": 2212.5
    },
    {
      "id": "6a8eb3d2916ba34ea2a3267e",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-08",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-08-26T10:01:36.452Z",
      "creditsUsed": 2.0,
      "overageCredits": 2.0,
      "base": 625.0,
      "gst": 112.5,
      "total": 737.5
    },
    {
      "id": "6ab0c790a0a4abb17f97edf5",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-09",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-09-21T07:00:19.596Z",
      "creditsUsed": 4.0,
      "overageCredits": 4.0,
      "base": 1250.0,
      "gst": 225.0,
      "total": 1475.0
    },
    {
      "id": "6aba3790701bc7dee7cf2a15",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-09",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-09-28T10:23:25.897Z",
      "creditsUsed": 2.0,
      "overageCredits": 2.0,
      "base": 625.0,
      "gst": 112.5,
      "total": 737.5
    },
    {
      "id": "6ac758c288b0cc42690af3c4",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-10",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-10-08T11:35:34.011Z",
      "creditsUsed": 10.0,
      "overageCredits": 5.33,
      "base": 1665.63,
      "gst": 299.81,
      "total": 1965.44
    },
    {
      "id": "6acdced6446075450b83da6d",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-10",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-10-13T07:47:47.258Z",
      "creditsUsed": 2.0,
      "overageCredits": 2.0,
      "base": 625.0,
      "gst": 112.5,
      "total": 737.5
    },
    {
      "id": "6acdee81c4164710e835cbad",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-10",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-10-13T10:05:57.205Z",
      "creditsUsed": 4.0,
      "overageCredits": 4.0,
      "base": 1250.0,
      "gst": 225.0,
      "total": 1475.0
    },
    {
      "id": "6ad1bfa462a286a44b0d1c96",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-10",
      "room": "67aee664d66dbd1992ce1d8c",
      "status": "Completed",
      "updatedAt": "2026-10-16T11:08:42.548Z",
      "creditsUsed": 2.0,
      "overageCredits": 2.0,
      "base": 625.0,
      "gst": 112.5,
      "total": 737.5
    },
    {
      "id": "6a69d110a4923455961d3251",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "69a2b19fb0e6ffd6c66cba3b",
      "month": "2026-07",
      "room": "69aa66d81ba99d435efcfd6f",
      "status": "Completed",
      "updatedAt": "2026-07-29T11:34:43.601Z",
      "creditsUsed": 4.0,
      "overageCredits": 1.91,
      "base": 477.5,
      "gst": 85.95,
      "total": 563.45
    },
    {
      "id": "6a69e66be5e0e5c2fbf11401",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "69a2b19fb0e6ffd6c66cba3b",
      "month": "2026-07",
      "room": "69aa66d81ba99d435efcfd6f",
      "status": "Completed",
      "updatedAt": "2026-07-29T12:32:17.471Z",
      "creditsUsed": 3.33,
      "overageCredits": 3.33,
      "base": 832.5,
      "gst": 149.85,
      "total": 982.35
    },
    {
      "id": "6a54cb8b180dfba7f11eaf7e",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "69c506a1773e5e381d820045",
      "month": "2026-07",
      "room": "69aa66d81ba99d435efcfd6f",
      "status": "Completed",
      "updatedAt": "2026-07-13T12:00:05.239Z",
      "creditsUsed": 4.0,
      "overageCredits": 4.0,
      "base": 1000.0,
      "gst": 180.0,
      "total": 1180.0
    },
    {
      "id": "6a94f74ac40dfe90dd0512a5",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "69faef2e008f11835939996b",
      "month": "2026-08",
      "room": "67aeeb29d66dbd1992ce1dfd",
      "status": "Completed",
      "updatedAt": "2026-08-31T11:34:07.492Z",
      "creditsUsed": 25.0,
      "overageCredits": 25.0,
      "base": 6250.0,
      "gst": 1125.0,
      "total": 7375.0
    },
    {
      "id": "6a97f82c07691abea4f5d960",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "69faef2e008f11835939996b",
      "month": "2026-09",
      "room": "67aeebbad66dbd1992ce1e0d",
      "status": "Completed",
      "updatedAt": "2026-09-24T06:53:18.448Z",
      "creditsUsed": 20.0,
      "overageCredits": 20.0,
      "base": 6000.0,
      "gst": 1080.0,
      "total": 7080.0
    },
    {
      "id": "6a97f8af1ff2208ffbe6f962",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "69faef2e008f11835939996b",
      "month": "2026-09",
      "room": "67aeeb29d66dbd1992ce1dfd",
      "status": "Completed",
      "updatedAt": "2026-09-24T08:24:15.287Z",
      "creditsUsed": 25.0,
      "overageCredits": 25.0,
      "base": 6250.0,
      "gst": 1125.0,
      "total": 7375.0
    },
    {
      "id": "6ae867980405fb050e9d630e",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "69faef2e008f11835939996b",
      "month": "2026-11",
      "room": "67aeeb29d66dbd1992ce1dfd",
      "status": "Completed",
      "updatedAt": "2026-11-04T11:35:12.991Z",
      "creditsUsed": 25.0,
      "overageCredits": 25.0,
      "base": 6250.0,
      "gst": 1125.0,
      "total": 7375.0
    },
    {
      "id": "6a6c4fb44fdbf89a9603a93d",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "6a0325e16c8693ad66458dc6",
      "month": "2026-07",
      "room": "67aeebbad66dbd1992ce1e0d",
      "status": "Completed",
      "updatedAt": "2026-08-03T04:57:41.467Z",
      "creditsUsed": 5.0,
      "overageCredits": 5.0,
      "base": 1500.0,
      "gst": 270.0,
      "total": 1770.0
    },
    {
      "id": "6a8678b4775b6fca496c5289",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "6a0325e16c8693ad66458dc6",
      "month": "2026-08",
      "room": "67aeeb29d66dbd1992ce1dfd",
      "status": "Completed",
      "updatedAt": "2026-08-24T07:52:12.120Z",
      "creditsUsed": 25.0,
      "overageCredits": 25.0,
      "base": 6250.0,
      "gst": 1125.0,
      "total": 7375.0
    },
    {
      "id": "6a86791f2c6b0127212c3a59",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "6a0325e16c8693ad66458dc6",
      "month": "2026-08",
      "room": "67aeeb29d66dbd1992ce1dfd",
      "status": "Completed",
      "updatedAt": "2026-08-24T07:52:08.044Z",
      "creditsUsed": 100.0,
      "overageCredits": 100.0,
      "base": 25000.0,
      "gst": 4500.0,
      "total": 29500.0
    },
    {
      "id": "6a8d7cf9c9d386da577a60db",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "6a0325e16c8693ad66458dc6",
      "month": "2026-08",
      "room": "67aee4c7d66dbd1992ce1d5b",
      "status": "Completed",
      "updatedAt": "2026-08-25T11:35:00.126Z",
      "creditsUsed": 2.0,
      "overageCredits": 2.0,
      "base": 1000.0,
      "gst": 180.0,
      "total": 1180.0
    },
    {
      "id": "6a9a6d9e21e645a8f89d1c1c",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "6a0325e16c8693ad66458dc6",
      "month": "2026-09",
      "room": "67aeebbad66dbd1992ce1e0d",
      "status": "Completed",
      "updatedAt": "2026-09-12T07:41:29.805Z",
      "creditsUsed": 30.0,
      "overageCredits": 30.0,
      "base": 9000.0,
      "gst": 1620.0,
      "total": 10620.0
    },
    {
      "id": "6aa395360bbbebcef2da7316",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "6a0325e16c8693ad66458dc6",
      "month": "2026-09",
      "room": "67aeebbad66dbd1992ce1e0d",
      "status": "Completed",
      "updatedAt": "2026-09-15T04:32:08.674Z",
      "creditsUsed": 40.0,
      "overageCredits": 40.0,
      "base": 12000.0,
      "gst": 2160.0,
      "total": 14160.0
    },
    {
      "id": "6afe91855a918240ae4ff8df",
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "6a0325e16c8693ad66458dc6",
      "month": "2026-11",
      "room": "67aee78fd66dbd1992ce1db2",
      "status": "Completed",
      "updatedAt": "2026-11-19T08:48:15.338Z",
      "creditsUsed": 4.0,
      "overageCredits": 4.0,
      "base": 1500.0,
      "gst": 270.0,
      "total": 1770.0
    }
  ],
  "ledgers": [
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-06",
      "monthStart": "2026-06-01T00:00:00.000Z",
      "consumed": 25.0,
      "remaining": -4.0,
      "clientUpdatedAt": "2026-11-25T04:53:43.699Z",
      "roomRates": {
        "67aeec23d66dbd1992ce1e15": [
          2.0,
          750.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-07",
      "monthStart": "2026-07-01T00:00:00.000Z",
      "consumed": 26.0,
      "remaining": -5.0,
      "clientUpdatedAt": "2026-11-25T04:53:43.699Z",
      "roomRates": {
        "67aeec23d66dbd1992ce1e15": [
          2.0,
          750.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-08",
      "monthStart": "2026-08-01T00:00:00.000Z",
      "consumed": 41.17,
      "remaining": -20.17,
      "clientUpdatedAt": "2026-11-25T04:53:43.699Z",
      "roomRates": {
        "67aeec23d66dbd1992ce1e15": [
          2.0,
          750.0
        ],
        "67aeea9cd66dbd1992ce1df4": [
          1.0,
          500.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-09",
      "monthStart": "2026-09-01T00:00:00.000Z",
      "consumed": 26.33,
      "remaining": -5.33,
      "clientUpdatedAt": "2026-11-25T04:53:43.699Z",
      "roomRates": {
        "67aeec23d66dbd1992ce1e15": [
          2.0,
          750.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-10",
      "monthStart": "2026-10-01T00:00:00.000Z",
      "consumed": 44.5,
      "remaining": -23.5,
      "clientUpdatedAt": "2026-11-25T04:53:43.699Z",
      "roomRates": {
        "67aeec23d66dbd1992ce1e15": [
          2.0,
          750.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f791",
      "month": "2026-11",
      "monthStart": "2026-11-01T00:00:00.000Z",
      "consumed": 40.0,
      "remaining": -19.0,
      "clientUpdatedAt": "2026-11-25T04:53:43.699Z",
      "roomRates": {
        "67aeec23d66dbd1992ce1e15": [
          2.0,
          750.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f79e",
      "month": "2026-06",
      "monthStart": "2026-06-01T00:00:00.000Z",
      "consumed": 15.5,
      "remaining": -7.5,
      "clientUpdatedAt": "2026-11-30T05:44:42.617Z",
      "roomRates": {
        "69aa672bafbb8ab203f0472d": [
          1.0,
          500.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f79e",
      "month": "2026-07",
      "monthStart": "2026-07-01T00:00:00.000Z",
      "consumed": 8.5,
      "remaining": -0.5,
      "clientUpdatedAt": "2026-11-30T05:44:42.617Z",
      "roomRates": {
        "69aa672bafbb8ab203f0472d": [
          1.0,
          500.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-05",
      "monthStart": "2026-05-01T00:00:00.000Z",
      "consumed": 41.32,
      "remaining": -11.319999999999999,
      "clientUpdatedAt": "2026-11-30T10:48:29.719Z",
      "roomRates": {
        "67aee664d66dbd1992ce1d8c": [
          4.0,
          1250.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-06",
      "monthStart": "2026-06-01T00:00:00.000Z",
      "consumed": 75.08,
      "remaining": -45.08,
      "clientUpdatedAt": "2026-11-30T10:48:29.719Z",
      "roomRates": {
        "67aee664d66dbd1992ce1d8c": [
          4.0,
          1250.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-07",
      "monthStart": "2026-07-01T00:00:00.000Z",
      "consumed": 117.16333333333334,
      "remaining": -87.16333333333333,
      "clientUpdatedAt": "2026-11-30T10:48:29.719Z",
      "roomRates": {
        "67aee664d66dbd1992ce1d8c": [
          4.0,
          1250.0
        ],
        "67aee763d66dbd1992ce1dad": [
          1.0,
          500.0
        ],
        "67aeec23d66dbd1992ce1e15": [
          2.0,
          750.0
        ],
        "67aee78fd66dbd1992ce1db2": [
          2.0,
          750.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-08",
      "monthStart": "2026-08-01T00:00:00.000Z",
      "consumed": 49.67,
      "remaining": -19.67,
      "clientUpdatedAt": "2026-11-30T10:48:29.719Z",
      "roomRates": {
        "67aee664d66dbd1992ce1d8c": [
          4.0,
          1250.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-09",
      "monthStart": "2026-09-01T00:00:00.000Z",
      "consumed": 36.0,
      "remaining": -5.999999999999998,
      "clientUpdatedAt": "2026-11-30T10:48:29.719Z",
      "roomRates": {
        "67aee664d66dbd1992ce1d8c": [
          4.0,
          1250.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "67ed3624182e7f9a0662f7a2",
      "month": "2026-10",
      "monthStart": "2026-10-01T00:00:00.000Z",
      "consumed": 43.33,
      "remaining": -13.33,
      "clientUpdatedAt": "2026-11-30T10:48:29.719Z",
      "roomRates": {
        "67aee664d66dbd1992ce1d8c": [
          4.0,
          1250.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "69a2b19fb0e6ffd6c66cba3b",
      "month": "2026-07",
      "monthStart": "2026-07-01T00:00:00.000Z",
      "consumed": 15.24,
      "remaining": -5.24,
      "clientUpdatedAt": "2026-11-26T05:32:55.415Z",
      "roomRates": {
        "69aa66d81ba99d435efcfd6f": [
          4.0,
          1000.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "69c506a1773e5e381d820045",
      "month": "2026-07",
      "monthStart": "2026-07-01T00:00:00.000Z",
      "consumed": 4.0,
      "remaining": -4.0,
      "clientUpdatedAt": "2026-09-09T10:14:16.705Z",
      "roomRates": {
        "69aa66d81ba99d435efcfd6f": [
          4.0,
          1000.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "69faef2e008f11835939996b",
      "month": "2026-08",
      "monthStart": "2026-08-01T00:00:00.000Z",
      "consumed": 25.0,
      "remaining": -25.0,
      "clientUpdatedAt": "2026-11-02T10:36:08.463Z",
      "roomRates": {
        "67aeeb29d66dbd1992ce1dfd": [
          25.0,
          6250.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "69faef2e008f11835939996b",
      "month": "2026-09",
      "monthStart": "2026-09-01T00:00:00.000Z",
      "consumed": 45.0,
      "remaining": -45.0,
      "clientUpdatedAt": "2026-11-02T10:36:08.463Z",
      "roomRates": {
        "67aeebbad66dbd1992ce1e0d": [
          10.0,
          3000.0
        ],
        "67aeeb29d66dbd1992ce1dfd": [
          25.0,
          6250.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "69faef2e008f11835939996b",
      "month": "2026-11",
      "monthStart": "2026-11-01T00:00:00.000Z",
      "consumed": 25.0,
      "remaining": -25.0,
      "clientUpdatedAt": "2026-11-02T10:36:08.463Z",
      "roomRates": {
        "67aeeb29d66dbd1992ce1dfd": [
          25.0,
          6250.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "6a0325e16c8693ad66458dc6",
      "month": "2026-07",
      "monthStart": "2026-07-01T00:00:00.000Z",
      "consumed": 5.0,
      "remaining": -5.0,
      "clientUpdatedAt": "2026-11-19T06:04:53.650Z",
      "roomRates": {
        "67aeebbad66dbd1992ce1e0d": [
          10.0,
          3000.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "6a0325e16c8693ad66458dc6",
      "month": "2026-08",
      "monthStart": "2026-08-01T00:00:00.000Z",
      "consumed": 127.0,
      "remaining": -127.0,
      "clientUpdatedAt": "2026-11-19T06:04:53.650Z",
      "roomRates": {
        "67aeeb29d66dbd1992ce1dfd": [
          25.0,
          6250.0
        ],
        "67aee4c7d66dbd1992ce1d5b": [
          1.0,
          500.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "6a0325e16c8693ad66458dc6",
      "month": "2026-09",
      "monthStart": "2026-09-01T00:00:00.000Z",
      "consumed": 70.0,
      "remaining": -70.0,
      "clientUpdatedAt": "2026-11-19T06:04:53.650Z",
      "roomRates": {
        "67aeebbad66dbd1992ce1e0d": [
          10.0,
          3000.0
        ]
      }
    },
    {
      "company": "6799f0cd6a01edbe1bc3fcea",
      "client": "6a0325e16c8693ad66458dc6",
      "month": "2026-11",
      "monthStart": "2026-11-01T00:00:00.000Z",
      "consumed": 4.0,
      "remaining": -4.0,
      "clientUpdatedAt": "2026-11-19T06:04:53.650Z",
      "roomRates": {
        "67aee78fd66dbd1992ce1db2": [
          2.0,
          750.0
        ]
      }
    }
  ]
};

function inspectSnapshot(target) {
  const issues = [];
  const skipped = [];
  const candidates = [];
  const liveRoomChecks = new Map();
  for (const ledger of data.ledgers) {
    const current = target.coworkingclients.findOne({
      _id: ObjectId(ledger.client),
      company: ObjectId(ledger.company),
      ...(ledger.clientUpdatedAt && { updatedAt: new Date(ledger.clientUpdatedAt) }),
      meetingCreditBalanceHistory: { $elemMatch: {
        monthStartDate: new Date(ledger.monthStart),
        consumedCredit: ledger.consumed,
        remainingCredit: ledger.remaining,
      } },
    }, { _id: 1 });
    if (!current) issues.push({ client: ledger.client, month: ledger.month, reason: "Credit ledger or client record changed" });
    for (const [room, [perHourCredit, perHourPrice]] of Object.entries(ledger.roomRates)) {
      liveRoomChecks.set(room, { company: ledger.company, perHourCredit, perHourPrice });
    }
  }

  for (const [room, expected] of liveRoomChecks) {
    if (!target.rooms.findOne({
      _id: ObjectId(room), company: ObjectId(expected.company),
      perHourCredit: expected.perHourCredit, perHourPrice: expected.perHourPrice,
    }, { _id: 1 })) issues.push({ room, reason: "Room rates changed" });
  }

  const targetIds = data.meetings.map((row) => ObjectId(row.id));
  const linkedRevenue = target.meetingclientrevenues.find({
    $and: [
      { $or: [{ meeting: { $in: targetIds } }, { meetingIds: { $in: targetIds } }] },
      { $or: [{ status: /^(paid|true|verified|completed)$/i }, { financeStatus: "Verified" }, { "invoice.link": { $exists: true } }] },
    ],
  }, { meeting: 1, meetingIds: 1 }).toArray();
  const settledIds = new Set(linkedRevenue.flatMap((entry) =>
    [entry.meeting, ...(entry.meetingIds ?? [])].filter(Boolean).map((id) => id.toHexString())
  ));

  for (const row of data.meetings) {
    const key = { _id: ObjectId(row.id), company: ObjectId(row.company), client: ObjectId(row.client) };
    const existing = target.meetings.findOne(key, { paymentStatus: 1 });
    if (existing?.paymentStatus === true || settledIds.has(row.id)) {
      skipped.push({ meetingId: row.id, reason: "Payment already recorded" });
      continue;
    }
    const filter = {
      ...key,
      meetingType: "Internal",
      bookedRoom: ObjectId(row.room),
      status: row.status,
      paymentStatus: false,
      creditsUsed: row.creditsUsed,
      updatedAt: new Date(row.updatedAt),
    };
    if (!target.meetings.findOne(filter, { _id: 1 })) {
      issues.push({ meetingId: row.id, reason: "Meeting snapshot changed" });
      continue;
    }
    candidates.push({
      updateOne: {
        filter,
        update: { $set: {
          creditsExceeded: true,
          overageCredits: row.overageCredits,
          creditOverages: [{ monthStart: new Date(row.month + "-01T00:00:00.000Z"), credits: row.overageCredits }],
          paymentBaseAmount: row.base,
          paymentGstAmount: row.gst,
          paymentAmount: row.total,
        } },
      },
    });
  }
  return { candidates, skipped, issues };
}

if (db.getName() !== EXPECTED_DATABASE) {
  throw new Error("Select " + EXPECTED_DATABASE + " before running this query.");
}

if (!APPLY_CHANGES) {
  const result = inspectSnapshot(db);
  printjson({
    mode: "Preview only",
    proposed: data.meetings.length,
    matchingUnpaid: result.candidates.length,
    skipped: result.skipped,
    issues: result.issues,
    readyToApply: result.issues.length === 0 && result.skipped.length === 0,
  });
} else {
  const session = db.getMongo().startSession();
  try {
    session.withTransaction(() => {
      const target = session.getDatabase(EXPECTED_DATABASE);
      const result = inspectSnapshot(target);
      if (result.issues.length || result.skipped.length) {
        printjson({ issues: result.issues, skipped: result.skipped });
        throw new Error("Data changed since export. No updates were applied.");
      }
      const write = target.meetings.bulkWrite(result.candidates, { ordered: true });
      if (write.matchedCount !== data.meetings.length) {
        throw new Error("Unexpected match count. The update was rolled back.");
      }
      printjson({ matched: write.matchedCount, modified: write.modifiedCount });
    });
  } finally {
    session.endSession();
  }
}
