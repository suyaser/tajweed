// Design-review screenshots without a simulator: every main screen in light and dark, Arabic and English, with the
// real fonts, at 390×844 (2×), top and scrolled to its end, into build/screens/. Not part of the suite (it lives in
// tool/), as Muqim's tool/screens_test.dart.
//   cd mobile && flutter test tool/screens_test.dart [--plain-name today]
// Parity run (scripts/parity.mjs): PARITY=1 in the environment shoots the Figma frame sizes (375×812, 768×1024) as a fresh
// learner onboarded with no lessons, into build/parity-shots/<screen>-<width>-<theme>-<lang>.png.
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
    for (final l in Lang.values) {
      for (final mode in [ThemeMode.light, ThemeMode.dark]) {
        for (final size in const [Size(375, 812), Size(768, 1024)]) {
          for (final MapEntry(key: screen, value: route) in routes.entries) {
            final name = '$screen-${size.width.toInt()}-${mode.name}-${l.name}';
            testWidgets(name, (tester) async {
              viewSize = size;
              addTearDown(() => viewSize = const Size(390, 844));
              openTemp(language: l);
              if (screen != 'onboarding') seedLearner(0);
              themeMode.value = mode;
              await open(tester, route());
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
        }
      }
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
