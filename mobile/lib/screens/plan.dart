// Port of src/screens/Plan.tsx (#/plan, the course map) for phones: the units as a vertical path; the open one shows
// its lessons and finale.
import 'package:flutter/material.dart';

import '../app/router.dart';
import '../app/services.dart';
import '../app/shell.dart';
import '../content/content.dart';
import '../core/course.dart';
import '../core/types.dart';
import '../i18n/i18n.dart';
import '../ui/kit.dart';
import '../ui/theme.dart';
import 'path.dart';

class Plan extends StatefulWidget {
  const Plan({super.key});
  @override
  State<Plan> createState() => _PlanState();
}

class _PlanState extends State<Plan> {
  bool _earlier = false;

  @override
  Widget build(BuildContext context) => ListenableBuilder(listenable: store, builder: (context, _) => _build(context));

  Widget _build(BuildContext context) {
    final units = content.units;
    final p = CourseProgress.of(store.data, units);
    final total = content.courseOrder.length;
    // the web's unit name: "Unit 0: البداية", the name Arabic in both languages
    String unitName(Unit u) => '${t('Unit {n}', {'n': u.n})}: ${u.nameAr}';
    return PageBody(gap: Space.md, items: [
      PageHeader(
        start: true,
        en: 'Course path',
        ar: '\u0627\u0644\u0645\u0633\u0627\u0631',
        detail: [t('{n} of {m} lessons done', {'n': p.done.length, 'm': total}), riwayah],
      ),
      SegmentedControl<String>(
        value: 'plan',
        onChanged: (v) => v == 'progress' ? go(context, 'progress') : null,
        options: [
          (value: 'plan', label: t('Plan'), icon: null),
          (value: 'progress', label: t('Progress'), icon: null),
        ],
      ),
      // refresh item 8: a finished unit is one row with a check, the open unit a card that leads with its next lesson,
      // a locked unit one dashed row
      Column(crossAxisAlignment: CrossAxisAlignment.stretch, spacing: Space.sm, children: [
        for (final u in units)
          switch (statusOf(u, p)) {
            UnitStatus.passed => _Row(
              done: true,
              icon: Icons.check,
              title: unitName(u),
              sub: '${t('done')}$sep${tn('{n} lesson', '{n} lessons', u.lessonIds.length)}',
              onTap: () => go(context, href('unit', u.id)),
            ),
            UnitStatus.active => _open(context, u, p),
            UnitStatus.locked => LockedUnit(name: unitName(u), when: t('Opens after unit {n}', {'n': u.n - 1})),
          },
      ]),
    ]);
  }

  /// The open unit (Plan.tsx OpenUnit): its name and progress, its next lesson (or finale) with the page's one button,
  /// the lessons after it, then the earlier ones folded.
  Widget _open(BuildContext context, Unit u, CourseProgress p) {
    final c = context.c, ty = context.type;
    final n = u.lessonIds.where(p.done.contains).length;
    final next = p.next.unit?.id == u.id ? p.next : null;
    final nextId = next?.kind == 'lesson' ? next!.id : null;
    final steps = nextId == null ? null : local.getSteps(nextId);
    final started = steps != null && ((steps['done'] as List).isNotEmpty || steps['current'] != 'hear');
    final done = [for (final id in u.lessonIds) if (p.done.contains(id)) id];
    final ahead = [for (final id in u.lessonIds) if (!p.done.contains(id) && id != nextId) id];
    final fin = u.finale;
    final finaleNext = next?.kind == 'finale';
    String name(String id) => content.getLesson(id)?.nameAr ?? '';
    _Row lessonRow(String id, {bool isDone = false}) => _Row(
      done: isDone,
      icon: isDone ? Icons.check : Icons.menu_book_outlined,
      title: name(id),
      sub: t('Lesson {n}', {'n': content.courseOrder.indexOf(id) + 1}),
      onTap: () => go(context, href('learn', id)),
    );
    final eyebrow = ty.label.weight(600).copyWith(letterSpacing: isAr ? 0 : 1.2); // tracking-wider
    final nextBox = nextId != null || (finaleNext && fin != null);
    final nl = nextId == null ? null : content.getLesson(nextId);
    return Container(
      padding: const EdgeInsets.all(Space.md),
      decoration: BoxDecoration(color: c.surfaceContainerLowest, borderRadius: BorderRadius.circular(Radii.card), border: Border.all(color: c.outlineVariant)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, spacing: Space.sm, children: [
        Text(isAr ? t('Unit {n}', {'n': u.n}) : t('Unit {n}', {'n': u.n}).toUpperCase(), style: eyebrow.copyWith(color: c.secondary)),
        Column(crossAxisAlignment: CrossAxisAlignment.start, spacing: Space.xxs, children: [
          Text(u.nameAr, textDirection: TextDirection.rtl, style: ty.naskh(22).weight(700).copyWith(color: c.onSurface)),
          if (!isAr) Text(u.nameEn, style: ty.bodyMd.weight(500).copyWith(color: c.onSurfaceVariant)),
        ]),
        if (u.lessonIds.isNotEmpty)
          Column(crossAxisAlignment: CrossAxisAlignment.stretch, spacing: Space.xsPlus, children: [
            Text(t('{n} of {m} lessons', {'n': n, 'm': u.lessonIds.length}), style: ty.bodyMd.copyWith(color: c.onSurfaceVariant)),
            Progress(value: n / u.lessonIds.length, label: t('{n} of {m} lessons done', {'n': n, 'm': u.lessonIds.length})),
          ]),
        if (nextBox)
          Container(
            padding: const EdgeInsets.all(Space.md),
            decoration: BoxDecoration(color: c.primaryContainer, borderRadius: BorderRadius.circular(Radii.control)),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, spacing: Space.sm, children: [
              Text(
                nextId != null ? t('Next: lesson {n}', {'n': content.courseOrder.indexOf(nextId) + 1}) : t('Unit {n} finale', {'n': u.n}),
                style: ty.label.weight(600).copyWith(color: c.onPrimaryContainer),
              ),
              Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(nl?.nameAr ?? fin!.label, textDirection: TextDirection.rtl, style: ty.naskh(22).copyWith(color: c.onSurface)),
                if (!isAr && nl != null) Text(nl.nameEn, style: ty.bodyMd.copyWith(color: c.onSurfaceVariant)),
              ]),
              AppButton(
                label: nextId != null ? (started ? t('Continue lesson') : t('Start lesson')) : t('Recite the finale'),
                iconEnd: Icons.arrow_forward,
                block: true,
                onPressed: () => go(context, nextId != null ? href('learn', nextId) : '${href('unit', u.id)}?finale=1'),
              ),
            ]),
          ),
        Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          for (final id in ahead) lessonRow(id),
          if (fin != null && !finaleNext && !p.finaleDone(u))
            _Row(icon: Icons.star_outline, title: fin.label, sub: t('Unit finale: recite the passage'), onTap: () => go(context, '${href('unit', u.id)}?finale=1')),
          if (done.isNotEmpty) ...[
            Semantics(
              button: true,
              expanded: _earlier,
              child: InkWell(
                borderRadius: BorderRadius.circular(Radii.control),
                onTap: () => setState(() => _earlier = !_earlier),
                child: ConstrainedBox(
                  constraints: const BoxConstraints(minHeight: Space.target),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: Space.sm),
                    child: Row(children: [
                      Expanded(child: Text(t('Earlier lessons ({n})', {'n': done.length}), style: ty.bodyLg.weight(600).copyWith(color: c.onSurface))),
                      AnimatedRotation(
                        turns: _earlier ? 0.25 : 0,
                        duration: const Duration(milliseconds: 150),
                        child: Icon(Icons.chevron_right, size: 20, color: c.onSurfaceVariant),
                      ),
                    ]),
                  ),
                ),
              ),
            ),
            if (_earlier) for (final id in done) lessonRow(id, isDone: true),
          ],
        ]),
        Align(
          alignment: AlignmentDirectional.centerStart,
          child: Semantics(
            label: t('Open unit {n}, {name}', {'n': u.n, 'name': isAr ? u.nameAr : u.nameEn}),
            child: AppButton(label: t('Open the unit'), iconEnd: Icons.chevron_right, variant: ButtonVariant.tertiary, onPressed: () => go(context, href('unit', u.id))),
          ),
        ),
      ]),
    );
  }
}

/// A row that opens something (Plan.tsx Row): icon disc (round with a teal check when done), title, one line, chevron.
class _Row extends StatelessWidget {
  const _Row({required this.icon, required this.title, this.sub, required this.onTap, this.done = false});
  final IconData icon;
  final String title;
  final String? sub;
  final VoidCallback onTap;
  final bool done;
  @override
  Widget build(BuildContext context) {
    final c = context.c, ty = context.type;
    return Semantics(
      button: true,
      container: true,
      child: InkWell(
        borderRadius: BorderRadius.circular(Radii.control),
        onTap: onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: Space.clearClose),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: Space.md, vertical: Space.sm),
            child: Row(spacing: Space.smPlus, children: [
              Container(
                width: done ? Space.target : Space.xl,
                height: done ? Space.target : Space.xl,
                decoration: done
                    ? BoxDecoration(color: c.surfaceContainer, shape: BoxShape.circle)
                    : BoxDecoration(color: c.surfaceContainer, borderRadius: BorderRadius.circular(Radii.control)),
                child: Icon(icon, size: 20, color: done ? c.primary : c.onSurfaceVariant),
              ),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, spacing: Space.xxs, children: [
                  Tx(title, style: ty.bodyLg.weight(600).copyWith(color: c.onSurface)),
                  if (sub != null) Tx(sub!, style: ty.bodyMd.copyWith(color: c.onSurfaceVariant)),
                ]),
              ),
              Icon(Icons.chevron_right, size: 20, color: c.onSurfaceVariant),
            ]),
          ),
        ),
      ),
    );
  }
}
