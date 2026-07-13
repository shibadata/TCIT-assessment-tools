const INSTRUMENT_MANIFEST = {
  "esms": {
    "tabName": "ESMS_Raw",
    "schemaVersion": "tcit-assessment-v1",
    "minScore": 0,
    "maxScore": 5,
    "expectedSections": 9,
    "expectedQuestions": 53,
    "overallMode": null,
    "bands": [],
    "sections": [
      {
        "id": "esms.s01",
        "order": 1,
        "questionIds": [
          "esms.s01.q01",
          "esms.s01.q02",
          "esms.s01.q03",
          "esms.s01.q04",
          "esms.s01.q05",
          "esms.s01.q06",
          "esms.s01.q07",
          "esms.s01.q08",
          "esms.s01.q09",
          "esms.s01.q10"
        ]
      },
      {
        "id": "esms.s02",
        "order": 2,
        "questionIds": [
          "esms.s02.q01",
          "esms.s02.q02",
          "esms.s02.q03",
          "esms.s02.q04",
          "esms.s02.q05",
          "esms.s02.q06",
          "esms.s02.q07",
          "esms.s02.q08",
          "esms.s02.q09",
          "esms.s02.q10",
          "esms.s02.q11",
          "esms.s02.q12"
        ]
      },
      {
        "id": "esms.s03",
        "order": 3,
        "questionIds": [
          "esms.s03.q01",
          "esms.s03.q02",
          "esms.s03.q03",
          "esms.s03.q04",
          "esms.s03.q05",
          "esms.s03.q06"
        ]
      },
      {
        "id": "esms.s04",
        "order": 4,
        "questionIds": [
          "esms.s04.q01",
          "esms.s04.q02",
          "esms.s04.q03",
          "esms.s04.q04"
        ]
      },
      {
        "id": "esms.s05",
        "order": 5,
        "questionIds": [
          "esms.s05.q01",
          "esms.s05.q02",
          "esms.s05.q03",
          "esms.s05.q04",
          "esms.s05.q05"
        ]
      },
      {
        "id": "esms.s06",
        "order": 6,
        "questionIds": [
          "esms.s06.q01",
          "esms.s06.q02",
          "esms.s06.q03",
          "esms.s06.q04"
        ]
      },
      {
        "id": "esms.s07",
        "order": 7,
        "questionIds": [
          "esms.s07.q01",
          "esms.s07.q02",
          "esms.s07.q03",
          "esms.s07.q04"
        ]
      },
      {
        "id": "esms.s08",
        "order": 8,
        "questionIds": [
          "esms.s08.q01",
          "esms.s08.q02",
          "esms.s08.q03",
          "esms.s08.q04"
        ]
      },
      {
        "id": "esms.s09",
        "order": 9,
        "questionIds": [
          "esms.s09.q01",
          "esms.s09.q02",
          "esms.s09.q03",
          "esms.s09.q04"
        ]
      }
    ]
  },
  "gpas": {
    "tabName": "GPAS_Raw",
    "schemaVersion": "tcit-assessment-v1",
    "minScore": 1,
    "maxScore": 5,
    "expectedSections": 9,
    "expectedQuestions": 30,
    "overallMode": "mean_of_sections",
    "bands": [
      {
        "min": 1.0,
        "max": 1.5,
        "label": "Chưa sẵn sàng"
      },
      {
        "min": 1.5,
        "max": 2.5,
        "label": "Chuẩn bị"
      },
      {
        "min": 2.5,
        "max": 3.5,
        "label": "Đạt chuẩn GPAS"
      },
      {
        "min": 3.5,
        "max": 4.5,
        "label": "Vượt chuẩn"
      },
      {
        "min": 4.5,
        "max": null,
        "label": "Mẫu mực APSN"
      }
    ],
    "sections": [
      {
        "id": "gpas.s01",
        "order": 1,
        "questionIds": [
          "gpas.s01.q01",
          "gpas.s01.q02",
          "gpas.s01.q03",
          "gpas.s01.q04"
        ]
      },
      {
        "id": "gpas.s02",
        "order": 2,
        "questionIds": [
          "gpas.s02.q01",
          "gpas.s02.q02",
          "gpas.s02.q03",
          "gpas.s02.q04"
        ]
      },
      {
        "id": "gpas.s03",
        "order": 3,
        "questionIds": [
          "gpas.s03.q01",
          "gpas.s03.q02",
          "gpas.s03.q03"
        ]
      },
      {
        "id": "gpas.s04",
        "order": 4,
        "questionIds": [
          "gpas.s04.q01",
          "gpas.s04.q02",
          "gpas.s04.q03"
        ]
      },
      {
        "id": "gpas.s05",
        "order": 5,
        "questionIds": [
          "gpas.s05.q01",
          "gpas.s05.q02",
          "gpas.s05.q03"
        ]
      },
      {
        "id": "gpas.s06",
        "order": 6,
        "questionIds": [
          "gpas.s06.q01",
          "gpas.s06.q02",
          "gpas.s06.q03"
        ]
      },
      {
        "id": "gpas.s07",
        "order": 7,
        "questionIds": [
          "gpas.s07.q01",
          "gpas.s07.q02",
          "gpas.s07.q03"
        ]
      },
      {
        "id": "gpas.s08",
        "order": 8,
        "questionIds": [
          "gpas.s08.q01",
          "gpas.s08.q02",
          "gpas.s08.q03"
        ]
      },
      {
        "id": "gpas.s09",
        "order": 9,
        "questionIds": [
          "gpas.s09.q01",
          "gpas.s09.q02",
          "gpas.s09.q03",
          "gpas.s09.q04"
        ]
      }
    ]
  },
  "tccs": {
    "tabName": "TCCS_Raw",
    "schemaVersion": "tcit-assessment-v1",
    "minScore": 1,
    "maxScore": 5,
    "expectedSections": 10,
    "expectedQuestions": 31,
    "overallMode": "mean_of_sections",
    "bands": [
      {
        "min": 1.0,
        "max": 1.5,
        "label": "Chưa đạt (Non-compliant)"
      },
      {
        "min": 1.5,
        "max": 2.5,
        "label": "Sơ khởi (Initial)"
      },
      {
        "min": 2.5,
        "max": 3.5,
        "label": "Đạt cơ bản (Basic Green Port)"
      },
      {
        "min": 3.5,
        "max": 4.5,
        "label": "Tiên tiến (Advanced Green Port)"
      },
      {
        "min": 4.5,
        "max": null,
        "label": "Xuất sắc (Excellent Green Port)"
      }
    ],
    "sections": [
      {
        "id": "tccs.s01",
        "order": 1,
        "questionIds": [
          "tccs.s01.q01",
          "tccs.s01.q02",
          "tccs.s01.q03",
          "tccs.s01.q04"
        ]
      },
      {
        "id": "tccs.s02",
        "order": 2,
        "questionIds": [
          "tccs.s02.q01",
          "tccs.s02.q02",
          "tccs.s02.q03",
          "tccs.s02.q04"
        ]
      },
      {
        "id": "tccs.s03",
        "order": 3,
        "questionIds": [
          "tccs.s03.q01",
          "tccs.s03.q02",
          "tccs.s03.q03",
          "tccs.s03.q04"
        ]
      },
      {
        "id": "tccs.s04",
        "order": 4,
        "questionIds": [
          "tccs.s04.q01",
          "tccs.s04.q02",
          "tccs.s04.q03",
          "tccs.s04.q04"
        ]
      },
      {
        "id": "tccs.s05",
        "order": 5,
        "questionIds": [
          "tccs.s05.q01",
          "tccs.s05.q02"
        ]
      },
      {
        "id": "tccs.s06",
        "order": 6,
        "questionIds": [
          "tccs.s06.q01",
          "tccs.s06.q02"
        ]
      },
      {
        "id": "tccs.s07",
        "order": 7,
        "questionIds": [
          "tccs.s07.q01",
          "tccs.s07.q02"
        ]
      },
      {
        "id": "tccs.s08",
        "order": 8,
        "questionIds": [
          "tccs.s08.q01",
          "tccs.s08.q02",
          "tccs.s08.q03"
        ]
      },
      {
        "id": "tccs.s09",
        "order": 9,
        "questionIds": [
          "tccs.s09.q01",
          "tccs.s09.q02",
          "tccs.s09.q03"
        ]
      },
      {
        "id": "tccs.s10",
        "order": 10,
        "questionIds": [
          "tccs.s10.q01",
          "tccs.s10.q02",
          "tccs.s10.q03"
        ]
      }
    ]
  }
};
