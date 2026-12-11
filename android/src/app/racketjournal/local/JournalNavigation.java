package app.racketjournal.local;

import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.RadioButton;

/** Four native sections occupy their own row above the Android system navigation. */
final class JournalNavigation extends LinearLayout {
    interface Listener { void open(String section); }
    private static final String[] KEYS = {"sessions","sync","trends","data"};
    private static final String[][] LABELS = {
        {"Sessions","Sync","Trends","Data"},
        {"Тренировки","Синхронизация","Динамика","Данные"},
        {"Sesiones","Sincronización","Tendencias","Datos"}
    };
    private static final int[] ICONS = {R.drawable.nav_sessions,R.drawable.nav_import,
                                        R.drawable.nav_trends,R.drawable.nav_data};
    private final RadioButton[] choices = new RadioButton[KEYS.length];

    JournalNavigation(Context context, Listener listener) {
        super(context);
        setOrientation(VERTICAL);
        setBackgroundColor(Color.rgb(23,35,30));
        setTag("tt-native-navigation");
        View divider = new View(context);
        divider.setBackgroundColor(Color.rgb(52,70,62));
        addView(divider,new LayoutParams(-1,1));
        LinearLayout row = new LinearLayout(context);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setPadding(dp(4),dp(4),dp(4),dp(4));
        addView(row,new LayoutParams(-1,0,1));
        ColorStateList colors = context.getColorStateList(R.color.nav_foreground);
        for (int i=0; i<KEYS.length; i++) {
            final String key=KEYS[i];
            RadioButton button=new RadioButton(context);
            choices[i]=button;
            button.setId(View.generateViewId());
            button.setTag("tt-nav-"+key);
            button.setButtonDrawable((Drawable)null);
            button.setBackgroundResource(R.drawable.nav_background);
            button.setGravity(Gravity.CENTER);
            button.setIncludeFontPadding(false);
            button.setMinWidth(0);
            button.setMinHeight(0);
            button.setPadding(dp(4),dp(5),dp(4),dp(4));
            button.setSingleLine(true);
            button.setTypeface(Typeface.create("sans-serif-medium",Typeface.NORMAL));
            button.setTextSize(TypedValue.COMPLEX_UNIT_SP,12);
            button.setTextColor(colors);
            Drawable icon=context.getDrawable(ICONS[i]).mutate();
            icon.setTintList(colors);
            int size=dp(21);
            icon.setBounds(0,0,size,size);
            button.setCompoundDrawables(null,icon,null,null);
            button.setCompoundDrawablePadding(dp(3));
            button.setOnClickListener(v -> listener.open(key));
            row.addView(button,new LinearLayout.LayoutParams(LayoutParams.WRAP_CONTENT,-1,1));
        }
    }

    int dp(int value) { return Math.round(value*getResources().getDisplayMetrics().density); }
    static boolean accepts(String key) {
        for (String item : KEYS) if (item.equals(key)) return true;
        return false;
    }
    void setBusy(boolean busy) {
        for (RadioButton button : choices) {
            button.setEnabled(!busy);
            button.setAlpha(busy ? 0.6f : 1f);
        }
    }
    void select(String current,String language) {
        String[] names=LABELS["ru".equals(language)?1:"es".equals(language)?2:0];
        for (int i=0; i<KEYS.length;i++) {
            RadioButton button=choices[i];
            if (!names[i].contentEquals(button.getText())) {
                button.setText(names[i]);
                button.setContentDescription(names[i]);
            }
            boolean on=KEYS[i].equals(current);
            button.setChecked(on);
            button.setSelected(on);
        }
    }
}
