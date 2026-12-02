// Port of src/screens/Onboarding.tsx: Welcome (language, backup restore) → Can you read this? → How it works → lesson 1.
// Reciter, study time and teacher days wait in Today's "Set up your routine" card after the first lesson.
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app/recovery.dart';
import '../app/router.dart';
import '../app/services.dart';
import '../app/shell.dart';
import '../content/content.dart';
import '../core/store.dart';
import '../i18n/i18n.dart';
import '../quran/verse.dart';
import '../ui/kit.dart';
import '../ui/theme.dart';
import 'resources.dart';
import 'study.dart';

const _brand = '\u0645\u0633\u0627\u0631 \u0627\u0644\u062a\u062c\u0648\u064a\u062f';
const _nurania = '\u0627\u0644\u0642\u0627\u0639\u062f\u0629 \u0627\u0644\u0646\u0648\u0631\u0627\u0646\u064a\u0629';

class Onboarding extends StatefulWidget {
  const Onboarding({super.key});
  @override
  State<Onboarding> createState() => _OnboardingState();
}

class _OnboardingState extends State<Onboarding> {
  int _step = 0;

  void _start() {
    store.completeOnboarding({});
    local.routinePending = true;
    final nav = Navigator.of(context);
    nav.pushAndRemoveUntil(buildRoute('today'), (_) => false); // under the lesson: ✕ returns to Today
    nav.push(buildRoute(href('learn', content.courseOrder.first)));
  }

  @override
  Widget build(BuildContext context) => PageBody(
    key: ValueKey(_step), // each step starts at the top
    maxWidth: widthNarrow,
    top: MediaQuery.sizeOf(context).width >= 768 ? Space.clearClose : Space.lg,
    // Welcome: the language and Begin on the first screen (refresh item 1), Begin pinned
    // from 768 the web's column (min-height 100dvh, its 64 top padding) leaves the bar 56 above the screen's foot
    bottom: _step == 0
        ? Padding(
            padding: EdgeInsets.only(bottom: MediaQuery.sizeOf(context).width >= 768 ? Space.xl + Space.md : 0),
            child: BottomBar(child: _WelcomeActions(onNext: () => setState(() => _step = 1))),
          )
        : null,
    items: switch (_step) {
      0 => _welcome(context),
      1 => [_ReadingCheck(onNext: () => setState(() => _step = 2))],
      _ => _how(context),
    },
  );

  List<Widget> _how(BuildContext context) {
    final c = context.c, ty = context.type;
    return [
      const _Steps(step: 2),
      Column(
        spacing: Space.xs,
        children: [
          Text('\u0643\u064a\u0641 \u064a\u0639\u0645\u0644', style: ty.arabicHeadline.copyWith(color: c.primary)),
          if (!isAr) Text(t('How the course works'), style: ty.headlineMd.copyWith(color: c.onSurface)),
          Text(
            t('Four things to know. You can read this again any time from Help.'),
            textAlign: TextAlign.center,
            style: ty.bodyMd.copyWith(color: c.onSurfaceVariant),
          ),
        ],
      ),
      const Basics(),
      AppButton(label: t('Start lesson 1'), iconEnd: Icons.arrow_forward, size: ButtonSize.lg, block: true, onPressed: _start),
    ];
  }

  List<Widget> _welcome(BuildContext context) {
    final c = context.c, ty = context.type;
    return [
      const _LangChoice(),
      Column(
        children: [
          Text(_brand, style: context.type.naskh(32).copyWith(color: c.primary).weight(700)),
          if (!isAr) Text('TAJWEED PATH', style: ty.label.copyWith(color: c.onSurfaceVariant, letterSpacing: 2.4, fontFamily: Fonts.inter)),
          const SizedBox(height: Space.sm),
          const GoldDivider(),
        ],
      ),
      const _Ayah(from: '73:4'),
      Text(
        t('A tajweed course on real Quran words, one lesson at a time.'),
        textAlign: TextAlign.center,
        style: ty.bodyLg.weight(600).copyWith(color: c.onSurface),
      ),
      Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: Space.sm,
        children: [
          for (final (icon, text) in [
            (Icons.headphones_outlined, t('Short lessons: hear it, say it, then learn the rule')),
            (Icons.menu_book_outlined, t('Each lesson ends on a real passage you recite')),
            (Icons.history_edu_outlined, t('Brings rules back before you forget them')),
            (Icons.record_voice_over_outlined, t("Keeps your teacher's corrections, if you have one")),
          ])
            Row(
              spacing: Space.sm,
              children: [
                Container(
                  width: Space.clearIcon - Space.smPlus,
                  height: Space.clearIcon - Space.smPlus,
                  decoration: BoxDecoration(color: c.surfaceContainer, borderRadius: BorderRadius.circular(Radii.control)),
                  child: Icon(icon, size: 20, color: c.onSurfaceVariant),
                ),
                Expanded(child: Text(text, style: ty.bodyMd.copyWith(color: c.onSurface))),
              ],
            ),
        ],
      ),
      // the honest note is a quiet line, not a gold callout
      Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: Space.xs,
        children: [
          Padding(padding: const EdgeInsets.only(top: Space.xxs), child: Icon(Icons.info_outline, size: 16, color: c.onSurfaceVariant)),
          Expanded(
            child: Text(t('It does not grade your recitation. Only a teacher can. Your recordings stay on this device.'), style: ty.label.copyWith(color: c.onSurfaceVariant)),
          ),
        ],
      ),
    ];
  }
}

/// The welcome's ayah on the page: the Quran text, its reference under it.
class _Ayah extends StatelessWidget {
  const _Ayah({required this.from});
  final String from;
  @override
  Widget build(BuildContext context) {
    // the web's VerseBlock size read, no brackets, its reference under it
    return VersesOf(
      from: from,
      builder: (context, vs, _) => vs == null
          ? const Skeleton(height: Space.target)
          : Directionality(
              textDirection: TextDirection.rtl,
              child: VerseBlock(ayah: QAyah.of(vs.first), size: VerseSize.read, brackets: false, tajweed: false, reference: verseRef(from)),
            ),
    );
  }
}

class _WelcomeActions extends StatefulWidget {
  const _WelcomeActions({required this.onNext});
  final VoidCallback onNext;
  @override
  State<_WelcomeActions> createState() => _WelcomeActionsState();
}

class _WelcomeActionsState extends State<_WelcomeActions> {
  String? _err;

  Future<void> _restore() async {
    try {
      final text = await pickBackupText();
      if (text == null) return;
      store.importJson(text);
      if (mounted) go(context, 'today');
    } catch (e) {
      setState(
        () => _err = RegExp('newer', caseSensitive: false).hasMatch('$e')
            ? t('This file is from a newer version of Tajweed Path. Update the app first.')
            : t("This file isn't a Tajweed Path backup."),
      );
    }
  }

  @override
  Widget build(BuildContext context) => Column(
    spacing: Space.xs,
    children: [
      AppButton(
        label: isAr ? '\u0627\u0628\u062f\u0623' : 'Begin \u00b7 \u0627\u0628\u062f\u0623',
        iconEnd: Icons.arrow_forward,
        block: true,
        onPressed: widget.onNext,
      ),
      AppButton(label: t('I have a backup file'), icon: Icons.restart_alt, variant: ButtonVariant.tertiary, size: ButtonSize.sm, onPressed: _restore),
      if (_err != null)
        Semantics(
          liveRegion: true,
          child: Text(_err!, style: context.type.bodyMd.copyWith(color: context.c.error)),
        ),
    ],
  );
}

/// The step dots and "Step n of 3 · name".
class _Steps extends StatelessWidget {
  const _Steps({required this.step});
  final int step;
  @override
  Widget build(BuildContext context) {
    final c = context.c, ty = context.type;
    final names = [t('Welcome'), t('Reading check'), t('How it works')];
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      spacing: Space.sm,
      children: [
        ExcludeSemantics(
          child: Row(
            spacing: 4,
            children: [
              for (var i = 0; i < 3; i++)
                Container(
                  width: i == step ? 16 : 6,
                  height: 6,
                  decoration: BoxDecoration(color: i <= step ? c.primary : c.surfaceContainerHighest, borderRadius: BorderRadius.circular(Radii.bar)),
                ),
            ],
          ),
        ),
        Text(t('Step {n} of {m}', {'n': step + 1, 'm': 3}), style: ty.label.copyWith(color: c.onSurfaceVariant)),
        const Sep(margin: 0),
        Text(names[step], style: ty.label.copyWith(color: c.onSurfaceVariant)),
      ],
    );
  }
}

/// An ayah (or two) in a card with its reference chip.
class _AyahCard extends StatelessWidget {
  const _AyahCard({required this.from, required this.to, required this.ref});
  final String from, to, ref;
  @override
  Widget build(BuildContext context) {
    final c = context.c, ty = context.type;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: Space.md, vertical: Space.lg),
      decoration: BoxDecoration(
        color: c.surfaceContainerLowest,
        borderRadius: BorderRadius.circular(Radii.card),
        border: Border.all(color: c.outlineVariant),
        boxShadow: c.shadowCard,
      ),
      child: Column(
        spacing: Space.sm,
        children: [
          VersesOf(
            from: from,
            to: to,
            builder: (context, vs, _) => vs == null
                ? const Skeleton(height: 56, width: 240)
                : Text(
                    vs.length == 1 ? vs.first.text : [for (final v in vs) '${v.text} \ufd3f${arDigits(v.verseKey.split(':')[1])}\ufd3e'].join(' '),
                    textAlign: TextAlign.center,
                    textDirection: TextDirection.rtl,
                    style: ty.quran.copyWith(color: c.onSurface),
                  ),
          ),
          AppChip(tone: ChipTone.gold, icon: Icons.bookmark_outline, label: ref),
        ],
      ),
    );
  }
}

/// Big two-way choice (aria-pressed), 64px.
class Choice extends StatelessWidget {
  const Choice({super.key, required this.on, required this.onTap, required this.child});
  final bool on;
  final VoidCallback onTap;
  final Widget child;
  @override
  Widget build(BuildContext context) {
    final c = context.c;
    return Semantics(
      button: true,
      toggled: on,
      child: Material(
        color: on ? c.surfaceContainerLowest : c.surfaceContainer,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(Radii.card),
          side: BorderSide(color: on ? c.primary : c.outlineVariant, width: on ? 2 : 1),
        ),
        child: InkWell(
          borderRadius: BorderRadius.circular(Radii.card),
          onTap: onTap,
          child: ConstrainedBox(
            constraints: const BoxConstraints(minHeight: 64),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: Space.md),
              child: Row(
                spacing: Space.sm,
                children: [
                  Expanded(
                    child: DefaultTextStyle.merge(
                      style: TextStyle(color: on ? c.primary : c.onSurface),
                      child: child,
                    ),
                  ),
                  Icon(on ? Icons.check_circle : Icons.radio_button_unchecked, size: 22, color: on ? c.primary : c.outline),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// First thing on Welcome: the interface language (saved on the device; switching rebuilds the app in it).
class _LangChoice extends StatelessWidget {
  const _LangChoice();
  @override
  Widget build(BuildContext context) {
    final c = context.c, ty = context.type;
    // one row at the top: the label at the start, the two languages as a small segmented control at the end
    return Semantics(
      label: 'Language \u00b7 \u0627\u0644\u0644\u063a\u0629',
      container: true,
      child: Row(
        spacing: Space.sm,
        children: [
          Expanded(
            child: ExcludeSemantics(
              child: Wrap(crossAxisAlignment: WrapCrossAlignment.center, children: [
                Text('\u0627\u0644\u0644\u063a\u0629', style: ty.arabicLabel.copyWith(color: c.outline)),
                if (!isAr) ...[const Sep(), Text('Language', style: ty.label.copyWith(color: c.outline))],
              ]),
            ),
          ),
          SizedBox(
            width: Space.rail - Space.xl + Space.sm, // w-52
            child: SegmentedControl<Lang>(
              small: true,
              value: lang.value,
              onChanged: saveLang,
              options: const [(value: Lang.ar, label: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', icon: null), (value: Lang.en, label: 'English', icon: null)],
            ),
          ),
        ],
      ),
    );
  }
}

/// No test, no gate: an honest question, and a pointer to القاعدة النورانية for anyone who can't read yet.
class _ReadingCheck extends StatefulWidget {
  const _ReadingCheck({required this.onNext});
  final VoidCallback onNext;
  @override
  State<_ReadingCheck> createState() => _ReadingCheckState();
}

class _ReadingCheckState extends State<_ReadingCheck> {
  String? _answer;
  @override
  Widget build(BuildContext context) {
    final c = context.c, ty = context.type;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: Space.lg,
      children: [
        const _Steps(step: 1),
        Column(
          spacing: Space.xs,
          children: [
            Text(
              t('Can you read this?'),
              textAlign: TextAlign.center,
              style: ty.headlineMd.copyWith(color: c.onSurface),
            ),
            Text(
              t('The course starts from reading Arabic with its marks (fatha, kasra, sukun\u2026). Read these aloud.'),
              textAlign: TextAlign.center,
              style: ty.bodyMd.copyWith(color: c.onSurfaceVariant),
            ),
          ],
        ),
        _AyahCard(from: '112:1', to: '112:2', ref: '${verseRef('112:1')}\u2013\u0662'),
        Column(
          spacing: Space.sm,
          children: [
            Choice(
              on: _answer == 'yes',
              onTap: () => setState(() => _answer = 'yes'),
              child: Text(t('Yes, I read it'), style: ty.bodyLg),
            ),
            Choice(
              on: _answer == 'slow',
              onTap: () => setState(() => _answer = 'slow'),
              child: Text(t('Not yet, or only slowly'), style: ty.bodyLg),
            ),
          ],
        ),
        if (_answer == 'slow')
          Callout(
            title: bidi(t('Start with \u0627\u0644\u0642\u0627\u0639\u062f\u0629 \u0627\u0644\u0646\u0648\u0631\u0627\u0646\u064a\u0629')),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Tx(
                  t(
                    'Learn the letters and marks first with \u0627\u0644\u0642\u0627\u0639\u062f\u0629 \u0627\u0644\u0646\u0648\u0631\u0627\u0646\u064a\u0629 (a short reading primer), alongside the first units or before them. A teacher or a maqra\u02bea can take you through it; see Resources.',
                  ),
                ),
                InkWell(
                  onTap: () => launchUrl(
                    Uri.parse('https://www.youtube.com/results?search_query=${Uri.encodeComponent(_nurania)}'),
                    mode: LaunchMode.externalApplication,
                  ),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(vertical: Space.xsPlus),
                    child: Text(
                      bidi(t('Watch \u0627\u0644\u0642\u0627\u0639\u062f\u0629 \u0627\u0644\u0646\u0648\u0631\u0627\u0646\u064a\u0629')),
                      style: ty.bodyMd.weight(600).copyWith(color: c.primary, decoration: TextDecoration.underline, decorationColor: c.primary),
                    ),
                  ),
                ),
              ],
            ),
          ),
        AppButton(label: t('Next'), iconEnd: Icons.arrow_forward, size: ButtonSize.lg, block: true, onPressed: _answer == null ? null : widget.onNext),
      ],
    );
  }
}
