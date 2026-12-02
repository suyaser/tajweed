// Design-review screenshots without a simulator: every main screen in light and dark, Arabic and English, with the
// real fonts, at 390×844 (2×), top and scrolled to its end, into build/screens/. Not part of the suite (it lives in
// tool/), as Muqim's tool/screens_test.dart.
//   cd mobile && flutter test tool/screens_test.dart [--plain-name today]
// Parity run (scripts/parity.mjs): PARITY=1 in the environment shoots every mobile frame of design/parity-map.json that is
// not `interactive`, at its size (375×812, 768×1024) and with the web's parity seed, into
// build/parity-shots/<page>-<width>-<theme>-<lang>.png (Review's empty state: review-empty-…, the map's `shot`).
import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:tajweed/app.dart';
import 'package:tajweed/app/services.dart';
import 'package:tajweed/audio/player.dart';
import 'package:tajweed/content/content.dart';
import 'package:tajweed/core/day.dart' show clock;
import 'package:tajweed/i18n/i18n.dart';

import '../test/harness.dart';

void main() {
  setUpAll(() async {
    await loadAll();
    // the test binding draws text in a box font: load the app's own (pubspec.yaml) and the icons
    final flutterRoot = Platform.environment['FLUTTER_ROOT'] ?? '/opt/homebrew/share/flutter';
    for (final (family, file) in [
      ('Inter', 'assets/fonts/Inter.ttf'),
      ('Noto Sans Arabic', 'assets/fonts/NotoSansArabic.ttf'),
      ('Noto Naskh Arabic', 'assets/fonts/NotoNaskhArabic.ttf'),
      ('Amiri', 'assets/fonts/Amiri-Regular.ttf'),
      ('Amiri Quran', 'assets/fonts/AmiriQuran-Regular.ttf'),
      ('MaterialIcons', '$flutterRoot/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf'),
    ]) {
      await (FontLoader(family)..addFont(Future.value(ByteData.sublistView(File(file).readAsBytesSync())))).load();
    }
  });
  setUp(() => makePlayer = () => Player(out: InstantOut(), online: () async => true));
  tearDown(() {
    lang.value = Lang.ar;
    themeMode.value = ThemeMode.system;
  });

  // name → route (content loads in setUpAll, so ids resolve inside the test)
  final routes = <String, String Function()>{
    'onboarding': () => 'onboarding',
    'today': () => 'today',
    'plan': () => 'plan',
    'progress': () => 'progress',
    'rules': () => 'rules',
    'rule': () => 'rules/${content.lessons.first.id}',
    'unit': () => 'unit/${content.units.first.id}',
    'learn': () => 'learn/${content.courseOrder.first}',
    'review': () => 'review?go=1',
    'listen': () => 'listen/112',
    'mutun': () => 'mutun/tuhfa',
    'settings': () => 'settings',
    'resources': () => 'resources',
    'guide': () => 'guide',
  };

  Future<void> shot(WidgetTester tester, String name) async {
    await tester.runAsync(() async {
      final view = tester.binding.renderViews.first;
      final image = await (view.debugLayer! as OffsetLayer).toImage(Offset.zero & view.size, pixelRatio: 2);
      final png = await image.toByteData(format: ui.ImageByteFormat.png);
      File('build/screens/$name.png')
        ..createSync(recursive: true)
        ..writeAsBytesSync(png!.buffer.asUint8List());
    });
  }

  final parity = Platform.environment['PARITY'] == '1';
  if (parity) {
    // every mobile frame of design/parity-map.json that a screen opens in (not `interactive`), seeded as the web's
    // index.html parity seed does: ?seed=mid (16 lessons, unit 1's finale, ikhfa next), &step=<id> (that step of
    // ikhfa open), &nosabaq=1 (Review skips the new-lesson offer), &fresh=1 (no saved data); without a query a learner onboarded on 2026-11-01. The clock is pinned to
    // Wednesday 2 December 2026, 09:00, the frames' date.
    final map = jsonDecode(File('../design/parity-map.json').readAsStringSync()) as Map<String, dynamic>;
    const mid = ['basics', 'istiadha', 'tabii', 'arid', 'iwad', 'tafkhim', 'ibtida', 'lam-q', 'lam-s', 'lam-jh', 'lam-jl', 'ghunnah', 'izhar', 'idgh-g', 'idgh-n', 'iqlab'];
    const steps = ['hear', 'notice', 'learn', 'say', 'find', 'check', 'recite'];
    DateTime pinned() => DateTime(2026, 12, 2, 9);
    for (final f in (map['frames'] as List).cast<Map<String, dynamic>>()) {
      if (f['platform'] != 'mobile' || f['interactive'] == true) continue;
      final q = Uri.splitQueryString(f['query'] as String? ?? '');
      final page = f['page'] == 'review' && f['state'] == 'empty' ? 'review-empty' : f['page'] as String;
      final name = '$page-${f['breakpoint']}-${f['theme']}-${f['lang']}';
      testWidgets(name, (tester) async {
        viewSize = Size((f['breakpoint'] as int).toDouble(), f['breakpoint'] == 375 ? 812 : 1024);
        clock = pinned;
        addTearDown(() {
          viewSize = const Size(390, 844);
          clock = DateTime.now;
        });
        openTemp(language: f['lang'] == 'en' ? Lang.en : Lang.ar, clock: pinned);
        if (q['fresh'] == null) {
          final done = q['seed'] == 'mid' ? mid : const <String>[];
          String day(int n) => DateTime.utc(2026, 12, 2 - n).toIso8601String().substring(0, 10);
          store.completeOnboarding({});
          final d = Map<String, dynamic>.from(store.data.j);
          d['settings'] = {...d['settings'] as Map, 'onboardedOn': done.isEmpty ? '2026-11-01' : '2026-11-10'};
          d['introductions'] = [
            for (final (i, id) in done.indexed) {'lessonId': id, 'on': day(16 - i), 'at': '${day(16 - i)}T08:00:00.000Z'},
          ];
          d['finales'] = [if (done.isNotEmpty) {'unitId': 'u1', 'on': day(5)}];
          store.importJson(jsonEncode(d));
          final s = steps.indexOf(q['step'] ?? '');
          // nosabaq=1: today's new-lesson offer already passed, so Review opens on its due list
          if (q['nosabaq'] != null) local.setMem({'skipSabaq': '2026-12-02'});
          if (s >= 0) {
            local.saveSteps('ikhfa', {'done': steps.sublist(0, s), 'visited': steps.sublist(0, s + 1), 'current': steps[s], 'on': '2026-12-02'});
          }
        }
        themeMode.value = f['theme'] == 'dark' ? ThemeMode.dark : ThemeMode.light;
        await open(tester, f['route'] as String);
        await tester.runAsync(() async {
          final view = tester.binding.renderViews.first;
          final image = await (view.debugLayer! as OffsetLayer).toImage(Offset.zero & view.size, pixelRatio: 2);
          final png = await image.toByteData(format: ui.ImageByteFormat.png);
          File('build/parity-shots/$name.png')
            ..createSync(recursive: true)
            ..writeAsBytesSync(png!.buffer.asUint8List());
        });
      });
    }
    return;
  }

  for (final l in Lang.values) {
    for (final mode in [ThemeMode.light, ThemeMode.dark]) {
      for (final MapEntry(key: screen, value: route) in routes.entries) {
        final name = '${screen}_${l.name}_${mode.name}';
        testWidgets(name, (tester) async {
          openTemp(language: l);
          if (screen != 'onboarding') seedLearner(5);
          themeMode.value = mode;
          await open(tester, route());
          await shot(tester, name);
          final down = find.byType(Scrollable).evaluate().map((e) => (e as StatefulElement).state as ScrollableState)
              .where((s) => s.axisDirection == AxisDirection.down && s.position.maxScrollExtent > 0).toList();
          if (down.isEmpty) return;
          for (final s in down) {
            s.position.jumpTo(s.position.maxScrollExtent);
          }
          await settle(tester);
          await shot(tester, '${name}_end');
        });
      }
    }
  }
}
